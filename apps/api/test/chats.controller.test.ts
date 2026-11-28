import { HttpException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import type { AuthenticatedRequest } from '../src/auth.guard.js';
import type { ChatExecutionService } from '../src/chat-execution.service.js';
import { ChatsController, parseUpdate } from '../src/chats.controller.js';
import type { ChatsService } from '../src/chats.service.js';

const principal = {
  displayName: null,
  id: '10000000-0000-4000-8000-000000000001',
  type: 'user' as const,
  username: 'user1',
};

function request(): AuthenticatedRequest {
  return {
    authenticatedSession: {
      principal,
      row: {
        absoluteExpiresAt: new Date(Date.now() + 60_000),
        id: '40000000-0000-4000-8000-000000000001',
      },
    } as never,
    headers: {},
  };
}

const response = () => ({ setHeader: vi.fn() });
const execution = {} as ChatExecutionService;

describe('ChatsController', () => {
  it('validates output token transport in persisted conversation parameters', () => {
    for (const outputTokenParameter of [
      'auto',
      'max_tokens',
      'max_completion_tokens',
    ]) {
      expect(
        parseUpdate({
          settingsRevision: '1',
          generationParameters: { outputTokenParameter },
        }),
      ).toMatchObject({ generationParameters: { outputTokenParameter } });
    }
    for (const outputTokenParameter of ['other', '', null, 2, ['auto']]) {
      expect(
        parseUpdate({
          settingsRevision: '1',
          generationParameters: { outputTokenParameter },
        }),
      ).toBeUndefined();
    }
  });
  it('rejects custom reasoning on legacy synchronous endpoints rather than silently ignoring it', async () => {
    const run = { execute: vi.fn(), regenerate: vi.fn() };
    const controller = new ChatsController(
      {} as ChatsService,
      run as unknown as ChatExecutionService,
    );
    const id = principal.id;
    const input = {
      content: 'hello',
      providerModelId: id,
      parameters: {},
      reasoning: { mode: 'openai-effort', value: 'high' },
    };
    await expect(
      controller.message(id, input, request(), response() as never),
    ).rejects.toBeInstanceOf(HttpException);
    await expect(
      controller.regenerate(id, id, input, request(), response() as never),
    ).rejects.toBeInstanceOf(HttpException);
    expect(run.execute).not.toHaveBeenCalled();
    expect(run.regenerate).not.toHaveBeenCalled();
  });
  it('loads the latest 50 active-path messages by default', async () => {
    const chats = { detail: vi.fn(() => Promise.resolve({ id: 'detail' })) };
    const controller = new ChatsController(
      chats as unknown as ChatsService,
      execution,
    );
    const id = '10000000-0000-4000-8000-000000000001';

    await expect(controller.detail(id, request(), response())).resolves.toEqual(
      { id: 'detail' },
    );
    expect(chats.detail).toHaveBeenCalledWith(principal, id, { limit: 50 });
  });

  it('validates the active message page cursor and maximum size', async () => {
    const chats = {
      messagePage: vi.fn(() => Promise.resolve({ messages: [] })),
    };
    const controller = new ChatsController(
      chats as unknown as ChatsService,
      execution,
    );
    const id = '10000000-0000-4000-8000-000000000001';

    await expect(
      controller.messages(id, '51', '100', request(), response()),
    ).resolves.toEqual({ messages: [] });
    expect(chats.messagePage).toHaveBeenCalledWith(principal, id, {
      beforeSequence: 51,
      limit: 100,
    });
    await expect(
      controller.messages(id, '0', '101', request(), response()),
    ).rejects.toBeInstanceOf(HttpException);
  });

  it('creates a conversation with the documented defaults', async () => {
    const chats = { create: vi.fn(() => Promise.resolve({ id: 'created' })) };
    const controller = new ChatsController(
      chats as unknown as ChatsService,
      execution,
    );

    await expect(controller.create({}, request(), response())).resolves.toEqual(
      { id: 'created' },
    );
    expect(chats.create).toHaveBeenCalledWith(principal, {
      contextTokenLimit: 100_000,
      imageTokenEstimate: 4096,
      defaultProviderModelId: null,
      generationParameters: {},
      historyMessageLimit: 0,
      requestTraceLimit: 3,
      responseTimeoutSeconds: 120,
      systemPrompt: '',
      title: '새 대화',
      titleSource: 'default',
      webSearchEnabled: false,
    });
  });

  it('accepts conversation-specific model and generation parameters', async () => {
    const chats = { update: vi.fn(() => Promise.resolve({ id: 'updated' })) };
    const controller = new ChatsController(
      chats as unknown as ChatsService,
      execution,
    );
    const id = '10000000-0000-4000-8000-000000000001';
    const modelId = '20000000-0000-4000-8000-000000000001';

    await expect(
      controller.update(
        id,
        {
          defaultProviderModelId: modelId,
          settingsRevision: '1',
          generationParameters: {
            temperature: 0.4,
            topP: 0.8,
          },
          responseTimeoutSeconds: 300,
        },
        request(),
        response(),
      ),
    ).resolves.toEqual({ id: 'updated' });
    expect(chats.update).toHaveBeenCalledWith(principal, id, {
      settingsRevision: '1',
      defaultProviderModelId: modelId,
      generationParameters: {
        temperature: 0.4,
        topP: 0.8,
      },
      responseTimeoutSeconds: 300,
    });
  });

  it('rejects a response timeout outside the conversation range', async () => {
    const chats = { update: vi.fn() };
    const controller = new ChatsController(
      chats as unknown as ChatsService,
      execution,
    );

    await expect(
      controller.update(
        '10000000-0000-4000-8000-000000000001',
        { responseTimeoutSeconds: 0 },
        request(),
        response(),
      ),
    ).rejects.toBeInstanceOf(HttpException);
    expect(chats.update).not.toHaveBeenCalled();
  });

  it('accepts zero as unlimited history and rejects an undersized context', async () => {
    const chats = { create: vi.fn() };
    const controller = new ChatsController(
      chats as unknown as ChatsService,
      execution,
    );

    await expect(
      controller.create(
        { contextTokenLimit: 999, historyMessageLimit: 0 },
        request(),
        response(),
      ),
    ).rejects.toBeInstanceOf(HttpException);
    expect(chats.create).not.toHaveBeenCalled();
  });

  it('requires a non-empty update and a valid conversation id', async () => {
    const chats = { update: vi.fn() };
    const controller = new ChatsController(
      chats as unknown as ChatsService,
      execution,
    );

    await expect(
      controller.update('not-a-uuid', {}, request(), response()),
    ).rejects.toBeInstanceOf(HttpException);
    expect(chats.update).not.toHaveBeenCalled();
  });

  it('passes validated attachment ids to chat execution', async () => {
    const execute = vi.fn(() => Promise.resolve());
    const controller = new ChatsController(
      {} as ChatsService,
      {
        execute,
      } as unknown as ChatExecutionService,
    );
    const conversationId = '10000000-0000-4000-8000-000000000001';
    const attachmentId = '30000000-0000-4000-8000-000000000001';
    const streamResponse = {
      end: vi.fn(),
      flushHeaders: vi.fn(),
      on: vi.fn(),
      setHeader: vi.fn(),
      write: vi.fn(),
    };

    await controller.message(
      conversationId,
      {
        attachmentIds: [attachmentId],
        content: '',
        parameters: {},
        providerModelId: '20000000-0000-4000-8000-000000000001',
      },
      request(),
      streamResponse,
    );

    expect(execute).toHaveBeenCalledWith(
      expect.objectContaining({
        attachmentIds: [attachmentId],
        content: '',
        conversationId,
      }),
      expect.any(Function),
      expect.any(AbortSignal),
    );
    expect(streamResponse.end).toHaveBeenCalledOnce();
  });

  it('rejects an invalid branch activation identifier', async () => {
    const chats = { activateBranch: vi.fn() };
    const controller = new ChatsController(
      chats as unknown as ChatsService,
      execution,
    );

    await expect(
      controller.activateBranch(
        '10000000-0000-4000-8000-000000000001',
        'not-a-uuid',
        request(),
        response(),
      ),
    ).rejects.toBeInstanceOf(HttpException);
    expect(chats.activateBranch).not.toHaveBeenCalled();
  });

  it('validates common image reservations while preserving omitted settings', async () => {
    expect(
      parseUpdate({ settingsRevision: '1', imageTokenEstimate: 8192 }),
    ).toEqual({ settingsRevision: '1', imageTokenEstimate: 8192 });
    for (const value of [null, '4096', 0, 1023, 1024.5, 2147483648]) {
      expect(
        parseUpdate({ settingsRevision: '1', imageTokenEstimate: value }),
      ).toBeUndefined();
      const controller = new ChatsController({} as ChatsService, execution);
      await expect(
        controller.create({ imageTokenEstimate: value }, request(), response()),
      ).rejects.toBeInstanceOf(HttpException);
    }
    expect(
      parseUpdate({ settingsRevision: '1', title: 'unchanged' }),
    ).not.toHaveProperty('imageTokenEstimate');
  });

  it('requires a valid model identifier for regeneration', async () => {
    const controller = new ChatsController({} as ChatsService, execution);

    await expect(
      controller.regenerate(
        '10000000-0000-4000-8000-000000000001',
        '20000000-0000-4000-8000-000000000001',
        { providerModelId: 'invalid' },
        request(),
        response(),
      ),
    ).rejects.toBeInstanceOf(HttpException);
  });
});
