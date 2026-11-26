import {
  assertComparisonSelected,
  comparisonError,
} from './chat-comparisons.js';
import type { Citations } from './chat-citations.js';
import { forkBeforeUserMessage } from './chat-message-revisions.js';
import { randomUUID } from 'node:crypto';

import { Injectable } from '@nestjs/common';
import type { DatabaseTransaction, JSONValue } from '@modelnaru/database';

import { isLatestRegenerationTarget } from './chat-branches.js';
import type { ChatParameters } from './chat-streaming.js';
import type { ChatPrincipal } from './chats.repository.js';
import { ConversationNotFoundError } from './chats.repository.js';
import { DatabaseService } from './database.service.js';
import { attachmentContext } from './text-attachments.js';

export interface ChatTurnRecord {
  activateBranchOnComplete: boolean;
  assistantMessageId: string;
  branchId: string;
  context: Array<{ content: string; id: string; role: 'assistant' | 'user' }>;
  contextTokenLimit: number;
  imageTokenEstimate: number;
  imageAttachments: Array<{
    byteSize: number;
    mediaType: 'image/jpeg' | 'image/png' | 'image/webp';
    storageKey: string;
  }>;
  previousActiveBranchId: string;
  requestTraceLimit: number;
  responseTimeoutSeconds: number;
  systemPrompt: string;
  webSearchEnabled: boolean;
  userMessageId: string | null;
}

interface RawConversationState {
  active_branch_id: string;
  context_token_limit: number;
  image_token_estimate: number;
  history_message_limit: number;
  request_trace_limit: number;
  response_timeout_seconds: number;
  settings_revision: string;
  system_prompt: string;
  web_search_enabled: boolean;
}

interface RawContextMessage {
  branch_id: string;
  content: string;
  id: string;
  role: 'assistant' | 'user';
  sequence_number: number;
  status: 'cancelled' | 'completed' | 'failed' | 'pending' | 'streaming';
}

interface RawAttachment {
  byte_size: string | number;
  extracted_text: string | null;
  file_kind: 'image' | 'pdf' | 'text';
  id: string;
  include_in_future_messages: boolean;
  message_id: string | null;
  original_name: string;
  media_type: string;
  storage_key: string;
}

export class ChatMessageStateError extends Error {}
export class ChatMessageEditError extends Error {}
export class ChatRegenerationTargetError extends Error {}
export class ChatAttachmentError extends Error {}
export class ChatSettingsConflictError extends Error {}

function requestParameters(parameters: ChatParameters): JSONValue {
  return { ...parameters };
}

function contentWithAttachments(
  message: RawContextMessage,
  attachments: RawAttachment[],
  includeAll = false,
): string {
  if (message.role !== 'user') return message.content;
  return attachmentContext(
    message.content,
    attachments
      .filter(
        (attachment) =>
          attachment.file_kind !== 'image' &&
          attachment.extracted_text !== null &&
          attachment.message_id === message.id &&
          (includeAll || attachment.include_in_future_messages),
      )
      .map((attachment) => ({
        originalName: attachment.original_name,
        text: attachment.extracted_text!,
      })),
  );
}

@Injectable()
export class ChatMessagesRepository {
  constructor(private readonly database: DatabaseService) {}

  private activeContext(
    transaction: DatabaseTransaction,
    conversationId: string,
    activeBranchId: string,
  ): Promise<RawContextMessage[]> {
    return transaction<RawContextMessage[]>`
      WITH RECURSIVE active_path AS (
        SELECT b.id, b.parent_branch_id, b.forked_from_message_id,
          NULL::integer AS before_sequence
        FROM conversation_branches b
        WHERE b.id = ${activeBranchId}
          AND b.conversation_id = ${conversationId}

        UNION ALL

        SELECT parent.id, parent.parent_branch_id,
          parent.forked_from_message_id, LEAST(child.before_sequence, fork.sequence_number)
        FROM active_path child
        JOIN conversation_branches parent
          ON parent.id = child.parent_branch_id
          AND parent.conversation_id = ${conversationId}
        JOIN messages fork
          ON fork.id = child.forked_from_message_id
          AND fork.conversation_id = ${conversationId}
      )
      SELECT m.id, m.branch_id, m.sequence_number, m.role, m.status, m.content
      FROM active_path path
      JOIN messages m ON m.branch_id = path.id
      WHERE m.conversation_id = ${conversationId}
        AND m.role IN ('user', 'assistant')
        AND (
          path.before_sequence IS NULL
          OR m.sequence_number < path.before_sequence
        )
      ORDER BY m.sequence_number, m.id
    `;
  }

  private async beginUsageEvent(
    transaction: DatabaseTransaction,
    principal: ChatPrincipal,
    input: {
      assistantMessageId: string;
      modelId: string;
      providerModelId: string;
      templateId: string;
    },
  ): Promise<void> {
    const principalLabel =
      principal.type === 'user'
        ? (
            await transaction<{ username: string }[]>`
              SELECT username FROM users WHERE id = ${principal.id}
            `
          )[0]?.username
        : `게스트 ${principal.id.slice(0, 8)}`;
    if (!principalLabel) throw new ConversationNotFoundError();
    await transaction`
      INSERT INTO usage_events (
        assistant_message_id, principal_type, principal_id, principal_label,
        provider_model_id, provider_template_id_snapshot, model_id_snapshot
      ) VALUES (
        ${input.assistantMessageId}, ${principal.type}, ${principal.id},
        ${principalLabel}, ${input.providerModelId}, ${input.templateId},
        ${input.modelId}
      )
    `;
  }

  async assertConversation(
    principal: ChatPrincipal,
    conversationId: string,
  ): Promise<void> {
    const sql = this.database.getClient();
    const rows =
      principal.type === 'user'
        ? await sql<{ id: string }[]>`
            SELECT id FROM conversations
            WHERE id = ${conversationId} AND user_id = ${principal.id}
            LIMIT 1
          `
        : await sql<{ id: string }[]>`
            SELECT id FROM conversations
            WHERE id = ${conversationId} AND guest_id = ${principal.id}
            LIMIT 1
          `;
    if (!rows[0]) throw new ConversationNotFoundError();
  }

  async beginTurn(
    principal: ChatPrincipal,
    input: {
      attachmentIds: string[];
      editUserMessageId?: string;
      content: string;
      conversationId: string;
      modelId: string;
      parameters: ChatParameters;
      providerModelId: string;
      settingsRevision?: string;
      templateId: string;
    },
    existingTransaction?: DatabaseTransaction,
  ): Promise<ChatTurnRecord> {
    const storedParameters = requestParameters(input.parameters);
    const work = async (
      transaction: DatabaseTransaction,
    ): Promise<ChatTurnRecord> => {
      if (!existingTransaction) {
        await transaction`SELECT pg_advisory_xact_lock(hashtext(${`chat-start:${principal.type}:${principal.id}`}))`;
        const [comparing] =
          await transaction`SELECT id FROM chat_jobs WHERE comparison_id IS NOT NULL AND status IN ('queued','pending','streaming')
          AND (user_id=${principal.type === 'user' ? principal.id : null}::uuid OR guest_id=${principal.type === 'guest' ? principal.id : null}::uuid) LIMIT 1`;
        if (comparing) comparisonError('CHAT_PRINCIPAL_BUSY');
      }
      const conversationRows =
        principal.type === 'user'
          ? await transaction<RawConversationState[]>`
              SELECT active_branch_id, settings_revision, history_message_limit,
                context_token_limit, image_token_estimate, request_trace_limit,
                response_timeout_seconds, system_prompt, web_search_enabled
              FROM conversations
              WHERE id = ${input.conversationId} AND user_id = ${principal.id}
              FOR UPDATE
            `
          : await transaction<RawConversationState[]>`
              SELECT active_branch_id, settings_revision, history_message_limit,
                context_token_limit, image_token_estimate, request_trace_limit,
                response_timeout_seconds, system_prompt, web_search_enabled
              FROM conversations
              WHERE id = ${input.conversationId} AND guest_id = ${principal.id}
              FOR UPDATE
            `;
      const conversation = conversationRows[0];
      if (!conversation) throw new ConversationNotFoundError();
      if (!existingTransaction)
        await assertComparisonSelected(
          transaction,
          principal,
          input.conversationId,
        );
      if (
        input.settingsRevision !== undefined &&
        conversation.settings_revision !== input.settingsRevision
      ) {
        throw new ChatSettingsConflictError();
      }
      if (input.editUserMessageId) {
        if (input.attachmentIds.length) throw new ChatMessageEditError();
        const active =
          await transaction`SELECT id FROM messages WHERE conversation_id=${input.conversationId} AND status IN ('pending','streaming') LIMIT 1`;
        if (active.length) throw new ChatMessageEditError();
        const fork = await forkBeforeUserMessage(
          transaction,
          input.conversationId,
          conversation.active_branch_id,
          input.editUserMessageId,
        );
        if (!fork || fork.target.content.trim() === input.content.trim())
          throw new ChatMessageEditError();
        conversation.active_branch_id = fork.branchId;
      }
      const previous = await this.activeContext(
        transaction,
        input.conversationId,
        conversation.active_branch_id,
      );
      const attachmentIds = [...new Set(input.attachmentIds)];
      if (
        attachmentIds.length !== input.attachmentIds.length ||
        attachmentIds.length > 10
      ) {
        throw new ChatAttachmentError();
      }
      const selectedAttachments: RawAttachment[] = [];
      for (const attachmentId of attachmentIds) {
        const rows = await transaction<RawAttachment[]>`
          SELECT id, message_id, original_name, extracted_text, byte_size,
            include_in_future_messages, file_kind, media_type, storage_key
          FROM attachments
          WHERE id = ${attachmentId}
            AND conversation_id = ${input.conversationId}
            AND message_id IS NULL
            AND status = 'ready'
            AND expires_at > now()
          FOR UPDATE
        `;
        if (!rows[0]) throw new ChatAttachmentError();
        selectedAttachments.push(rows[0]);
      }
      if (input.editUserMessageId) {
        selectedAttachments.push(
          ...(await transaction<RawAttachment[]>`
          SELECT a.id,r.message_id,a.original_name,a.extracted_text,a.byte_size,a.include_in_future_messages,a.file_kind,a.media_type,a.storage_key
          FROM attachments a JOIN message_attachment_references r ON r.attachment_id=a.id
          WHERE a.conversation_id=${input.conversationId} AND r.message_id=${input.editUserMessageId}
            AND a.status='ready' AND a.expires_at>now() FOR UPDATE OF a
        `),
        );
        if (!input.content.trim() && !selectedAttachments.length)
          throw new ChatMessageEditError();
      }
      const priorAttachments = await transaction<RawAttachment[]>`
        SELECT a.id, r.message_id, original_name, extracted_text, byte_size,
          include_in_future_messages, file_kind, media_type, storage_key
        FROM attachments a JOIN message_attachment_references r ON r.attachment_id=a.id
        WHERE conversation_id = ${input.conversationId}
          AND status = 'ready'
          AND expires_at > now()
        FOR UPDATE OF a
      `;
      const last = previous.at(-1);
      const userMessageId = randomUUID();
      const assistantMessageId = randomUUID();
      const userSequence = (last?.sequence_number ?? 0) + 1;
      await transaction`
        INSERT INTO messages (
          id, conversation_id, branch_id, parent_message_id, sequence_number,
          role, status, content, completed_at
        ) VALUES (
          ${userMessageId}, ${input.conversationId},
          ${conversation.active_branch_id}, ${last?.id ?? null},
          ${userSequence}, 'user', 'completed', ${input.content}, now()
        )
      `;
      if (input.editUserMessageId) {
        await transaction`INSERT INTO message_attachment_links(message_id,attachment_id)
          SELECT ${userMessageId},r.attachment_id FROM message_attachment_references r
          JOIN attachments a ON a.id=r.attachment_id
          WHERE r.message_id=${input.editUserMessageId} AND a.conversation_id=${input.conversationId}`;
      }
      for (const attachment of selectedAttachments) {
        if (!input.editUserMessageId)
          await transaction`
          UPDATE attachments
          SET message_id = ${userMessageId}
          WHERE id = ${attachment.id} AND message_id IS NULL
        `;
        attachment.message_id = userMessageId;
      }
      await transaction`
        INSERT INTO messages (
          id, conversation_id, branch_id, parent_message_id, sequence_number,
          role, status, content, provider_model_id,
          provider_template_id_snapshot, model_id_snapshot,
          request_parameters
        ) VALUES (
          ${assistantMessageId}, ${input.conversationId},
          ${conversation.active_branch_id}, ${userMessageId},
          ${userSequence + 1}, 'assistant', 'pending', '',
          ${input.providerModelId}, ${input.templateId}, ${input.modelId},
          ${transaction.json(storedParameters)}
        )
      `;
      await this.beginUsageEvent(transaction, principal, {
        assistantMessageId,
        modelId: input.modelId,
        providerModelId: input.providerModelId,
        templateId: input.templateId,
      });
      await transaction`
        UPDATE conversations SET updated_at = now()
        WHERE id = ${input.conversationId}
      `;
      const priorContext = previous
        .filter((message) => message.status === 'completed')
        .map((message) => ({
          content: contentWithAttachments(message, priorAttachments),
          id: message.id,
          role: message.role,
        }));
      const limited =
        conversation.history_message_limit === 0
          ? priorContext
          : priorContext.slice(-conversation.history_message_limit);
      return {
        activateBranchOnComplete: false,
        assistantMessageId,
        branchId: conversation.active_branch_id,
        context: [
          ...limited,
          {
            content: attachmentContext(
              input.content,
              selectedAttachments
                .filter(
                  (attachment) =>
                    attachment.file_kind !== 'image' &&
                    attachment.extracted_text !== null,
                )
                .map((attachment) => ({
                  originalName: attachment.original_name,
                  text: attachment.extracted_text!,
                })),
            ),
            id: userMessageId,
            role: 'user',
          },
        ],
        contextTokenLimit: conversation.context_token_limit,
        imageTokenEstimate: conversation.image_token_estimate,
        imageAttachments: [...selectedAttachments, ...priorAttachments]
          .filter(
            (attachment) =>
              attachment.file_kind === 'image' &&
              (selectedAttachments.includes(attachment) ||
                (attachment.include_in_future_messages &&
                  previous.some(
                    (message) => message.id === attachment.message_id,
                  ))),
          )
          .map((attachment) => ({
            byteSize: Number(attachment.byte_size),
            mediaType: attachment.media_type as
              'image/jpeg' | 'image/png' | 'image/webp',
            storageKey: attachment.storage_key,
          })),
        previousActiveBranchId: conversation.active_branch_id,
        requestTraceLimit: conversation.request_trace_limit,
        responseTimeoutSeconds: conversation.response_timeout_seconds,
        systemPrompt: conversation.system_prompt,
        userMessageId,
        webSearchEnabled: conversation.web_search_enabled,
      };
    };
    return existingTransaction
      ? work(existingTransaction)
      : this.database.getClient().begin(work);
  }

  async beginComparisonAlternative(
    transaction: DatabaseTransaction,
    principal: ChatPrincipal,
    conversationId: string,
    first: ChatTurnRecord,
    model: {
      providerModelId: string;
      modelId: string;
      templateId: string;
      parameters: ChatParameters;
    },
  ): Promise<ChatTurnRecord> {
    const branchId = randomUUID(),
      assistantMessageId = randomUUID();
    const [target] = await transaction<
      { sequence_number: number }[]
    >`SELECT sequence_number FROM messages WHERE id=${first.assistantMessageId} AND conversation_id=${conversationId}`;
    if (!target || !first.userMessageId) throw new ChatMessageStateError();
    await transaction`INSERT INTO conversation_branches(id,conversation_id,parent_branch_id,forked_from_message_id) VALUES(${branchId},${conversationId},${first.branchId},${first.assistantMessageId})`;
    await transaction`INSERT INTO messages(id,conversation_id,branch_id,parent_message_id,sequence_number,role,status,content,provider_model_id,provider_template_id_snapshot,model_id_snapshot,request_parameters)
      VALUES(${assistantMessageId},${conversationId},${branchId},${first.userMessageId},${target.sequence_number},'assistant','pending','',${model.providerModelId},${model.templateId},${model.modelId},${transaction.json(requestParameters(model.parameters))})`;
    await this.beginUsageEvent(transaction, principal, {
      assistantMessageId,
      modelId: model.modelId,
      providerModelId: model.providerModelId,
      templateId: model.templateId,
    });
    return {
      ...first,
      assistantMessageId,
      branchId,
      activateBranchOnComplete: false,
    };
  }

  async beginRegeneration(
    principal: ChatPrincipal,
    input: {
      assistantMessageId: string;
      conversationId: string;
      modelId: string;
      parameters: ChatParameters;
      providerModelId: string;
      settingsRevision?: string;
      templateId: string;
    },
    existingTransaction?: DatabaseTransaction,
  ): Promise<ChatTurnRecord> {
    const storedParameters = requestParameters(input.parameters);
    const work = async (
      transaction: DatabaseTransaction,
    ): Promise<ChatTurnRecord> => {
      if (!existingTransaction) {
        await transaction`SELECT pg_advisory_xact_lock(hashtext(${`chat-start:${principal.type}:${principal.id}`}))`;
        const [comparing] =
          await transaction`SELECT id FROM chat_jobs WHERE comparison_id IS NOT NULL AND status IN ('queued','pending','streaming')
          AND (user_id=${principal.type === 'user' ? principal.id : null}::uuid OR guest_id=${principal.type === 'guest' ? principal.id : null}::uuid) LIMIT 1`;
        if (comparing) comparisonError('CHAT_PRINCIPAL_BUSY');
      }
      const conversationRows =
        principal.type === 'user'
          ? await transaction<RawConversationState[]>`
              SELECT active_branch_id, settings_revision, history_message_limit,
                context_token_limit, image_token_estimate, request_trace_limit,
                response_timeout_seconds, system_prompt, web_search_enabled
              FROM conversations
              WHERE id = ${input.conversationId} AND user_id = ${principal.id}
              FOR UPDATE
            `
          : await transaction<RawConversationState[]>`
              SELECT active_branch_id, settings_revision, history_message_limit,
                context_token_limit, image_token_estimate, request_trace_limit,
                response_timeout_seconds, system_prompt, web_search_enabled
              FROM conversations
              WHERE id = ${input.conversationId} AND guest_id = ${principal.id}
              FOR UPDATE
            `;
      const conversation = conversationRows[0];
      if (!conversation) throw new ConversationNotFoundError();
      if (!existingTransaction)
        await assertComparisonSelected(
          transaction,
          principal,
          input.conversationId,
        );
      if (
        input.settingsRevision !== undefined &&
        conversation.settings_revision !== input.settingsRevision
      ) {
        throw new ChatSettingsConflictError();
      }

      const activeMessages = await this.activeContext(
        transaction,
        input.conversationId,
        conversation.active_branch_id,
      );
      const attachments = await transaction<RawAttachment[]>`
        SELECT a.id, r.message_id, original_name, extracted_text, byte_size,
          include_in_future_messages, file_kind, media_type, storage_key
        FROM attachments a JOIN message_attachment_references r ON r.attachment_id=a.id
        WHERE conversation_id = ${input.conversationId}
          AND status = 'ready'
          AND expires_at > now()
      `;
      const targetIndex = activeMessages.findIndex(
        (message) => message.id === input.assistantMessageId,
      );
      const target = activeMessages[targetIndex];
      const targetUser = activeMessages[targetIndex - 1];
      if (
        !target ||
        !isLatestRegenerationTarget(activeMessages, input.assistantMessageId) ||
        !targetUser ||
        targetUser.role !== 'user' ||
        targetUser.status !== 'completed'
      ) {
        throw new ChatRegenerationTargetError();
      }

      const branchId = randomUUID();
      const assistantMessageId = randomUUID();
      await transaction`
        INSERT INTO conversation_branches (
          id, conversation_id, parent_branch_id, forked_from_message_id
        ) VALUES (
          ${branchId}, ${input.conversationId},
          ${conversation.active_branch_id}, ${target.id}
        )
      `;
      await transaction`
        INSERT INTO messages (
          id, conversation_id, branch_id, parent_message_id, sequence_number,
          role, status, content, provider_model_id,
          provider_template_id_snapshot, model_id_snapshot,
          request_parameters
        ) VALUES (
          ${assistantMessageId}, ${input.conversationId}, ${branchId},
          ${targetUser.id}, ${target.sequence_number}, 'assistant', 'pending', '',
          ${input.providerModelId}, ${input.templateId}, ${input.modelId},
          ${transaction.json(storedParameters)}
        )
      `;
      await this.beginUsageEvent(transaction, principal, {
        assistantMessageId,
        modelId: input.modelId,
        providerModelId: input.providerModelId,
        templateId: input.templateId,
      });
      await transaction`
        UPDATE conversations SET updated_at = now()
        WHERE id = ${input.conversationId}
      `;

      const priorContext = activeMessages
        .slice(0, targetIndex)
        .filter((message) => message.status === 'completed')
        .map((message) => ({
          content: contentWithAttachments(
            message,
            attachments,
            message.id === targetUser.id,
          ),
          id: message.id,
          role: message.role,
        }));
      const limited =
        conversation.history_message_limit === 0
          ? priorContext
          : priorContext.slice(-conversation.history_message_limit);
      return {
        activateBranchOnComplete: true,
        assistantMessageId,
        branchId,
        context: limited,
        contextTokenLimit: conversation.context_token_limit,
        imageTokenEstimate: conversation.image_token_estimate,
        imageAttachments: attachments
          .filter(
            (attachment) =>
              attachment.file_kind === 'image' &&
              (attachment.message_id === targetUser.id ||
                (attachment.include_in_future_messages &&
                  activeMessages
                    .slice(0, targetIndex)
                    .some((message) => message.id === attachment.message_id))),
          )
          .map((attachment) => ({
            byteSize: Number(attachment.byte_size),
            mediaType: attachment.media_type as
              'image/jpeg' | 'image/png' | 'image/webp',
            storageKey: attachment.storage_key,
          })),
        previousActiveBranchId: conversation.active_branch_id,
        requestTraceLimit: conversation.request_trace_limit,
        responseTimeoutSeconds: conversation.response_timeout_seconds,
        systemPrompt: conversation.system_prompt,
        userMessageId: null,
        webSearchEnabled: conversation.web_search_enabled,
      };
    };
    return existingTransaction
      ? work(existingTransaction)
      : this.database.getClient().begin(work);
  }

  async markStreaming(assistantMessageId: string): Promise<void> {
    const rows = await this.database.getClient()<{ id: string }[]>`
      UPDATE messages
      SET status = 'streaming'
      WHERE id = ${assistantMessageId}
        AND role = 'assistant'
        AND status = 'pending'
      RETURNING id
    `;
    if (!rows[0]) throw new ChatMessageStateError();
  }

  async saveCitations(
    assistantMessageId: string,
    citations: Citations,
  ): Promise<void> {
    await this.database.getClient()`UPDATE messages SET citations=${this.database.getClient().json(citations)} WHERE id=${assistantMessageId} AND role='assistant' AND status IN ('pending','streaming')`;
  }

  async complete(
    assistantMessageId: string,
    input: {
      activateBranch?: {
        branchId: string;
        conversationId: string;
        previousActiveBranchId: string;
      };
      content: string;
      inputTokens: number | null;
      outputTokens: number | null;
    },
  ): Promise<void> {
    await this.database.getClient().begin(async (transaction) => {
      const rows = await transaction<{ id: string }[]>`
        UPDATE messages
        SET status = 'completed', content = ${input.content},
          input_tokens = ${input.inputTokens}, output_tokens = ${input.outputTokens},
          error_code = NULL, completed_at = now()
        WHERE id = ${assistantMessageId}
          AND role = 'assistant'
          AND status IN ('pending', 'streaming')
        RETURNING id
      `;
      if (!rows[0]) throw new ChatMessageStateError();
      await transaction`
        UPDATE usage_events
        SET status = 'completed',
          input_tokens = ${input.inputTokens},
          output_tokens = ${input.outputTokens},
          usage_known = ${input.inputTokens !== null || input.outputTokens !== null},
          duration_ms = GREATEST(
            0,
            floor(extract(epoch FROM (now() - started_at)) * 1000)::integer
          ),
          completed_at = now()
        WHERE assistant_message_id = ${assistantMessageId}
          AND status = 'pending'
      `;
      if (input.activateBranch) {
        await transaction`
          UPDATE conversations
          SET active_branch_id = ${input.activateBranch.branchId}
          WHERE id = ${input.activateBranch.conversationId}
            AND active_branch_id = ${input.activateBranch.previousActiveBranchId}
        `;
      }
    });
  }

  async finishIncomplete(
    assistantMessageId: string,
    input: {
      content: string;
      errorCode: string;
      inputTokens: number | null;
      outputTokens: number | null;
      status: 'cancelled' | 'failed';
    },
  ): Promise<void> {
    await this.database.getClient().begin(async (transaction) => {
      await transaction`
        UPDATE messages
        SET status = ${input.status}, content = ${input.content},
          input_tokens = ${input.inputTokens},
          output_tokens = ${input.outputTokens},
          error_code = ${input.errorCode}, completed_at = NULL
        WHERE id = ${assistantMessageId}
          AND role = 'assistant'
          AND status IN ('pending', 'streaming')
      `;
      await transaction`
        UPDATE usage_events
        SET status = ${input.status},
          input_tokens = ${input.inputTokens},
          output_tokens = ${input.outputTokens},
          usage_known = ${input.inputTokens !== null || input.outputTokens !== null},
          duration_ms = GREATEST(
            0,
            floor(extract(epoch FROM (now() - started_at)) * 1000)::integer
          ),
          completed_at = now()
        WHERE assistant_message_id = ${assistantMessageId}
          AND status = 'pending'
      `;
    });
  }

  async cancelPending(
    principal: ChatPrincipal,
    conversationId: string,
    assistantMessageId: string,
  ): Promise<void> {
    await this.database.getClient().begin(async (transaction) => {
      const rows =
        principal.type === 'user'
          ? await transaction<{ id: string }[]>`
              UPDATE messages m
              SET status = 'cancelled', error_code = 'CHAT_CANCELLED'
              FROM conversations c
              WHERE m.id = ${assistantMessageId}
                AND m.conversation_id = ${conversationId}
                AND m.conversation_id = c.id
                AND c.user_id = ${principal.id}
                AND m.role = 'assistant'
                AND m.status IN ('pending', 'streaming')
              RETURNING m.id
            `
          : await transaction<{ id: string }[]>`
              UPDATE messages m
              SET status = 'cancelled', error_code = 'CHAT_CANCELLED'
              FROM conversations c
              WHERE m.id = ${assistantMessageId}
                AND m.conversation_id = ${conversationId}
                AND m.conversation_id = c.id
                AND c.guest_id = ${principal.id}
                AND m.role = 'assistant'
                AND m.status IN ('pending', 'streaming')
              RETURNING m.id
            `;
      if (!rows[0]) throw new ChatMessageStateError();
      await transaction`
        UPDATE usage_events
        SET status = 'cancelled',
          duration_ms = GREATEST(
            0,
            floor(extract(epoch FROM (now() - started_at)) * 1000)::integer
          ),
          completed_at = now()
        WHERE assistant_message_id = ${assistantMessageId}
          AND status = 'pending'
      `;
    });
  }
}
