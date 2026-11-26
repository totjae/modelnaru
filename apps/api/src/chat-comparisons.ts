import { HttpException } from '@nestjs/common';
import type { DatabaseTransaction } from '@modelnaru/database';
import type { ChatPrincipal } from './chats.repository.js';
import type { Citations } from './chat-citations.js';

export function comparisonError(code: string, status = 409): never {
  throw new HttpException({ error: { code, message: code } }, status);
}
export interface ComparisonLeg {
  messageId: string;
  branchId: string;
  jobId: string | null;
  modelId: string | null;
  providerModelId: string | null;
  status:
    'queued' | 'pending' | 'streaming' | 'completed' | 'failed' | 'cancelled';
  content: string;
  citations: Citations;
  errorCode: string | null;
  durationMs: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  parameters: Record<string, unknown>;
}
export interface ComparisonView {
  id: string;
  conversationId: string;
  userMessageId: string;
  chosenMessageId: string | null;
  cancelRequested: boolean;
  inputTokenLimit: number;
  settingsRevision: string;
  isLatestQuestion: boolean;
  legs: ComparisonLeg[];
}
export async function readComparison(
  sql: DatabaseTransaction,
  principal: ChatPrincipal,
  conversationId: string,
  comparisonId?: string,
): Promise<ComparisonView | null> {
  const [conversation] = await sql<
    { active_branch_id: string; settings_revision: string }[]
  >`SELECT active_branch_id,settings_revision FROM conversations WHERE id=${conversationId}
    AND user_id IS NOT DISTINCT FROM ${principal.type === 'user' ? principal.id : null}::uuid
    AND guest_id IS NOT DISTINCT FROM ${principal.type === 'guest' ? principal.id : null}::uuid`;
  if (!conversation) comparisonError('CHAT_NOT_FOUND', 404);
  const [row] = await sql<
    {
      id: string;
      user_message_id: string;
      first_assistant_message_id: string;
      second_assistant_message_id: string;
      chosen_message_id: string | null;
      cancel_requested: boolean;
      input_token_limit: number;
      latest: boolean;
    }[]
  >`
    WITH RECURSIVE path AS (
      SELECT b.id,b.parent_branch_id,b.forked_from_message_id,NULL::integer AS before_sequence FROM conversation_branches b WHERE b.id=${conversation.active_branch_id} AND b.conversation_id=${conversationId}
      UNION ALL SELECT p.id,p.parent_branch_id,p.forked_from_message_id,LEAST(child.before_sequence,fork.sequence_number)
      FROM path child JOIN conversation_branches p ON p.id=child.parent_branch_id AND p.conversation_id=${conversationId}
      JOIN messages fork ON fork.id=child.forked_from_message_id AND fork.conversation_id=${conversationId}
    ), questions AS (
      SELECT m.id,m.sequence_number FROM path JOIN messages m ON m.branch_id=path.id AND m.conversation_id=${conversationId}
      WHERE m.role='user' AND (path.before_sequence IS NULL OR m.sequence_number<path.before_sequence)
    ) SELECT c.*,q.sequence_number=(SELECT max(sequence_number) FROM questions) AS latest
    FROM chat_comparisons c JOIN questions q ON q.id=c.user_message_id WHERE c.conversation_id=${conversationId}
      AND (${comparisonId ?? null}::uuid IS NULL OR c.id=${comparisonId ?? null}::uuid)
    ORDER BY c.created_at DESC,c.id DESC LIMIT 1`;
  if (!row) {
    if (comparisonId) comparisonError('CHAT_NOT_FOUND', 404);
    return null;
  }
  const legs = await sql<
    ComparisonLeg[]
  >`SELECT m.id AS "messageId",m.branch_id AS "branchId",j.id AS "jobId",m.model_id_snapshot AS "modelId",m.provider_model_id AS "providerModelId",
    COALESCE(j.status,m.status) AS status,COALESCE(j.checkpoint_content,m.content) AS content,m.citations,m.error_code AS "errorCode",
    COALESCE(j.input_tokens,m.input_tokens) AS "inputTokens",COALESCE(j.output_tokens,m.output_tokens) AS "outputTokens",m.request_parameters AS parameters,
    (EXTRACT(epoch FROM (COALESCE(j.finished_at,m.completed_at)-m.created_at))*1000)::float8 AS "durationMs"
    FROM messages m LEFT JOIN chat_jobs j ON j.assistant_message_id=m.id
    WHERE m.conversation_id=${conversationId} AND m.id IN (${row.first_assistant_message_id},${row.second_assistant_message_id})
    ORDER BY CASE WHEN m.id=${row.first_assistant_message_id} THEN 0 ELSE 1 END`;
  return {
    id: row.id,
    conversationId,
    userMessageId: row.user_message_id,
    chosenMessageId: row.chosen_message_id,
    cancelRequested: row.cancel_requested,
    inputTokenLimit: row.input_token_limit,
    settingsRevision: String(conversation.settings_revision),
    isLatestQuestion: row.latest,
    legs,
  };
}
export async function assertComparisonSelected(
  sql: DatabaseTransaction,
  principal: ChatPrincipal,
  conversationId: string,
) {
  const comparison = await readComparison(sql, principal, conversationId);
  if (
    comparison?.isLatestQuestion &&
    !comparison.chosenMessageId &&
    comparison.legs.some((l) => l.status === 'completed')
  )
    comparisonError('CHAT_COMPARISON_SELECTION_REQUIRED');
}
export async function chooseComparison(
  sql: DatabaseTransaction,
  principal: ChatPrincipal,
  conversationId: string,
  comparisonId: string,
  messageId: string,
  revision: string,
) {
  await sql`SELECT id FROM conversations WHERE id=${conversationId} FOR UPDATE`;
  const comparison = await readComparison(
    sql,
    principal,
    conversationId,
    comparisonId,
  );
  if (!comparison?.isLatestQuestion) comparisonError('CHAT_NOT_FOUND', 404);
  if (comparison.settingsRevision !== revision)
    comparisonError('CHAT_SETTINGS_CONFLICT');
  if (
    comparison.legs.some((l) =>
      ['queued', 'pending', 'streaming'].includes(l.status),
    )
  )
    comparisonError('CHAT_CONVERSATION_BUSY');
  const [busy] =
    await sql`SELECT 1 FROM messages WHERE conversation_id=${conversationId} AND status IN ('pending','streaming') LIMIT 1`;
  if (busy) comparisonError('CHAT_CONVERSATION_BUSY');
  const leg = comparison.legs.find(
    (l) => l.messageId === messageId && l.status === 'completed',
  );
  if (!leg) comparisonError('CHAT_INPUT_INVALID', 400);
  await sql`UPDATE chat_comparisons SET chosen_message_id=${messageId} WHERE id=${comparisonId}`;
  await sql`UPDATE conversations SET active_branch_id=${leg.branchId},settings_revision=settings_revision+1 WHERE id=${conversationId}`;
  return readComparison(sql, principal, conversationId, comparisonId);
}
