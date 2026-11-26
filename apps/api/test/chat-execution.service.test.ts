import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AccessService } from '../src/access.service.js';
import {
  type AttachmentsService,
  ImageRequestTooLargeError,
} from '../src/attachments.service.js';
import type { AuthenticatedPrincipal } from '../src/auth.service.js';
import { ChatExecutionService } from '../src/chat-execution.service.js';
import type { ChatMessagesRepository } from '../src/chat-messages.repository.js';
import type { ChatProviderService } from '../src/chat-provider.service.js';
import { providerTemplateById } from '../src/provider-catalog.js';
import type { SummarizationService } from '../src/summarization.service.js';
import { ContextSummarizationUnavailableError } from '../src/summarization.service.js';

const releaseProvider = vi.fn(async () => {});
beforeEach(() => releaseProvider.mockClear());
afterEach(() => expect(releaseProvider).toHaveBeenCalledTimes(1));

const principal: AuthenticatedPrincipal = {
  displayName: null,
  id: '10000000-0000-4000-8000-000000000001',
  type: 'user',
  username: 'user1',
};

describe('ChatExecutionService', () => {
  it('keeps partial usage when the provider reaches its output limit', async () => {
    const access = {
      assertModelAllowed: vi.fn(() => Promise.resolve()),
      reserveDailyRequest: vi.fn(() => Promise.resolve()),
    };
    const messages = {
      assertConversation: vi.fn(() => Promise.resolve()),
      beginTurn: vi.fn(() =>
        Promise.resolve({
          activateBranchOnComplete: false,
          assistantMessageId: '30000000-0000-4000-8000-000000000001',
          branchId: '60000000-0000-4000-8000-000000000001',
          context: [
            {
              content: 'hello',
              id: '40000000-0000-4000-8000-000000000001',
              role: 'user',
            },
          ],
          contextTokenLimit: 100_000,
          imageAttachments: [],
          previousActiveBranchId: '60000000-0000-4000-8000-000000000001',
          requestTraceLimit: 0,
          responseTimeoutSeconds: 120,
          systemPrompt: '',
          userMessageId: '40000000-0000-4000-8000-000000000001',
          webSearchEnabled: false,
        }),
      ),
      markStreaming: vi.fn(() => Promise.resolve()),
      complete: vi.fn(() => Promise.resolve()),
      finishIncomplete: vi.fn(() => Promise.resolve()),
    };
    const providers = {
      async acquire(this: { resolve: () => Promise<unknown> }) {
        return { runtime: await this.resolve(), release: releaseProvider };
      },
      resolve: vi.fn(() =>
        Promise.resolve({
          apiKey: 'secret',
          baseUrl: 'https://api.openai.com/v1',
          contextWindow: null,
          maxOutputTokens: null,
          modelId: 'gpt-test',
          providerModelId: '20000000-0000-4000-8000-000000000001',
          supportsImageInput: false,
          supportsWebSearch: false,
          template: providerTemplateById('openai')!,
        }),
      ),
    };
    const providerBody = [
      { choices: [{ delta: { content: '가' }, finish_reason: null }] },
      {
        choices: [{ delta: {}, finish_reason: 'length' }],
        usage: { prompt_tokens: 3, completion_tokens: 7 },
      },
    ]
      .map((event) => `data: ${JSON.stringify(event)}\n\n`)
      .join('');
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(providerBody))),
    );
    try {
      const service = new ChatExecutionService(
        access as unknown as AccessService,
        {} as AttachmentsService,
        providers as unknown as ChatProviderService,
        messages as unknown as ChatMessagesRepository,
        {} as SummarizationService,
      );
      const events: Array<{ type: string; code?: string }> = [];
      await service.execute(
        {
          attachmentIds: [],
          content: 'hello',
          conversationId: '50000000-0000-4000-8000-000000000001',
          maximumGeneratedTextBytes: 65_536,
          parameters: {},
          principal,
          providerModelId: '20000000-0000-4000-8000-000000000001',
        },
        (event) => {
          events.push(event);
        },
      );
      expect(messages.finishIncomplete).toHaveBeenCalledWith(
        '30000000-0000-4000-8000-000000000001',
        expect.objectContaining({
          content: '가',
          errorCode: 'CHAT_OUTPUT_LIMIT',
          inputTokens: 3,
          outputTokens: 7,
          status: 'failed',
        }),
      );
      expect(messages.complete).not.toHaveBeenCalled();
      expect(events.at(-1)).toMatchObject({
        code: 'CHAT_OUTPUT_LIMIT',
        type: 'error',
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('rejects image attachments before quota use when the model capability is disabled', async () => {
    const access = {
      assertModelAllowed: vi.fn(() => Promise.resolve()),
      reserveDailyRequest: vi.fn(),
    };
    const messages = {
      assertConversation: vi.fn(() => Promise.resolve()),
      beginTurn: vi.fn(() =>
        Promise.resolve({
          activateBranchOnComplete: false,
          assistantMessageId: '30000000-0000-4000-8000-000000000001',
          branchId: '60000000-0000-4000-8000-000000000001',
          context: [
            {
              content: '이미지를 설명해줘',
              id: '40000000-0000-4000-8000-000000000001',
              role: 'user',
            },
          ],
          contextTokenLimit: 100_000,
          imageAttachments: [
            {
              byteSize: 1_024,
              mediaType: 'image/png',
              storageKey: 'aa/image-id',
            },
          ],
          previousActiveBranchId: '60000000-0000-4000-8000-000000000001',
          systemPrompt: '',
          userMessageId: '40000000-0000-4000-8000-000000000001',
        }),
      ),
      finishIncomplete: vi.fn(() => Promise.resolve()),
    };
    const service = new ChatExecutionService(
      access as unknown as AccessService,
      { readImage: vi.fn() } as unknown as AttachmentsService,
      {
        async acquire(this: { resolve: () => Promise<unknown> }) {
          return { runtime: await this.resolve(), release: releaseProvider };
        },
        resolve: vi.fn(() =>
          Promise.resolve({
            apiKey: 'secret',
            baseUrl: 'https://api.openai.com/v1',
            contextWindow: null,
            maxOutputTokens: null,
            modelId: 'gpt-test',
            providerModelId: '20000000-0000-4000-8000-000000000001',
            supportsImageInput: false,
            supportsWebSearch: false,
            template: providerTemplateById('openai')!,
          }),
        ),
      } as unknown as ChatProviderService,
      messages as unknown as ChatMessagesRepository,
      { fitContext: vi.fn() } as unknown as SummarizationService,
    );
    const events: Array<{ code?: string; type: string }> = [];

    await service.execute(
      {
        attachmentIds: ['70000000-0000-4000-8000-000000000001'],
        content: '이미지를 설명해줘',
        conversationId: '50000000-0000-4000-8000-000000000001',
        parameters: {},
        principal,
        providerModelId: '20000000-0000-4000-8000-000000000001',
      },
      (event) => {
        events.push(event);
      },
    );

    expect(access.reserveDailyRequest).not.toHaveBeenCalled();
    expect(messages.finishIncomplete).toHaveBeenCalledWith(
      '30000000-0000-4000-8000-000000000001',
      expect.objectContaining({
        errorCode: 'CHAT_IMAGE_MODEL_UNSUPPORTED',
        status: 'failed',
      }),
    );
    expect(events).toContainEqual(
      expect.objectContaining({
        code: 'CHAT_IMAGE_MODEL_UNSUPPORTED',
        type: 'error',
      }),
    );
  });

  it('rejects an oversized image set before reading provider quota', async () => {
    const access = {
      assertModelAllowed: vi.fn(() => Promise.resolve()),
      reserveDailyRequest: vi.fn(),
    };
    const attachments = {
      readImages: vi.fn(() => Promise.reject(new ImageRequestTooLargeError())),
    };
    const messages = {
      assertConversation: vi.fn(() => Promise.resolve()),
      beginTurn: vi.fn(() =>
        Promise.resolve({
          activateBranchOnComplete: false,
          assistantMessageId: '30000000-0000-4000-8000-000000000001',
          branchId: '60000000-0000-4000-8000-000000000001',
          context: [
            {
              content: 'describe the images',
              id: '40000000-0000-4000-8000-000000000001',
              role: 'user',
            },
          ],
          contextTokenLimit: 100_000,
          imageAttachments: [
            {
              byteSize: 20_971_521,
              mediaType: 'image/png',
              storageKey: 'aa/image-id',
            },
          ],
          previousActiveBranchId: '60000000-0000-4000-8000-000000000001',
          requestTraceLimit: 0,
          systemPrompt: '',
          userMessageId: '40000000-0000-4000-8000-000000000001',
        }),
      ),
      finishIncomplete: vi.fn(() => Promise.resolve()),
    };
    const service = new ChatExecutionService(
      access as unknown as AccessService,
      attachments as unknown as AttachmentsService,
      {
        async acquire(this: { resolve: () => Promise<unknown> }) {
          return { runtime: await this.resolve(), release: releaseProvider };
        },
        resolve: vi.fn(() =>
          Promise.resolve({
            apiKey: 'secret',
            baseUrl: 'https://api.openai.com/v1',
            contextWindow: null,
            maxOutputTokens: null,
            modelId: 'gpt-test',
            providerModelId: '20000000-0000-4000-8000-000000000001',
            supportsImageInput: true,
            imageTokenEstimate: 1_024,
            supportsWebSearch: false,
            template: providerTemplateById('openai')!,
          }),
        ),
      } as unknown as ChatProviderService,
      messages as unknown as ChatMessagesRepository,
      { fitContext: vi.fn() } as unknown as SummarizationService,
    );
    const events: Array<{ code?: string; type: string }> = [];

    await service.execute(
      {
        attachmentIds: ['70000000-0000-4000-8000-000000000001'],
        content: 'describe the images',
        conversationId: '50000000-0000-4000-8000-000000000001',
        parameters: {},
        principal,
        providerModelId: '20000000-0000-4000-8000-000000000001',
      },
      (event) => {
        events.push(event);
      },
    );

    expect(attachments.readImages).toHaveBeenCalled();
    expect(access.reserveDailyRequest).not.toHaveBeenCalled();
    expect(messages.finishIncomplete).toHaveBeenCalledWith(
      '30000000-0000-4000-8000-000000000001',
      expect.objectContaining({
        errorCode: 'CHAT_IMAGE_PAYLOAD_TOO_LARGE',
        status: 'failed',
      }),
    );
    expect(events).toContainEqual(
      expect.objectContaining({
        code: 'CHAT_IMAGE_PAYLOAD_TOO_LARGE',
        type: 'error',
      }),
    );
  });

  it('stops before quota reservation when context exceeds the configured limit', async () => {
    const access = {
      assertModelAllowed: vi.fn(() => Promise.resolve()),
      reserveDailyRequest: vi.fn(),
    };
    const providers = {
      async acquire(this: { resolve: () => Promise<unknown> }) {
        return { runtime: await this.resolve(), release: releaseProvider };
      },
      resolve: vi.fn(() =>
        Promise.resolve({
          apiKey: 'secret',
          baseUrl: 'https://api.openai.com/v1',
          modelId: 'gpt-test',
          providerModelId: '20000000-0000-4000-8000-000000000001',
          supportsImageInput: false,
          supportsWebSearch: false,
          template: providerTemplateById('openai')!,
        }),
      ),
    };
    const messages = {
      assertConversation: vi.fn(() => Promise.resolve()),
      beginTurn: vi.fn(() =>
        Promise.resolve({
          assistantMessageId: '30000000-0000-4000-8000-000000000001',
          activateBranchOnComplete: false,
          branchId: '60000000-0000-4000-8000-000000000001',
          context: [
            {
              content: 'too long',
              id: '40000000-0000-4000-8000-000000000001',
              role: 'user',
            },
          ],
          contextTokenLimit: 2,
          imageAttachments: [],
          previousActiveBranchId: '60000000-0000-4000-8000-000000000001',
          systemPrompt: '',
          userMessageId: '40000000-0000-4000-8000-000000000001',
        }),
      ),
      finishIncomplete: vi.fn(() => Promise.resolve()),
    };
    const summarization = {
      fitContext: vi.fn(() =>
        Promise.reject(new ContextSummarizationUnavailableError()),
      ),
    };
    const service = new ChatExecutionService(
      access as unknown as AccessService,
      { readImage: vi.fn() } as unknown as AttachmentsService,
      providers as unknown as ChatProviderService,
      messages as unknown as ChatMessagesRepository,
      summarization as unknown as SummarizationService,
    );
    const events: unknown[] = [];

    await service.execute(
      {
        attachmentIds: [],
        content: 'too long',
        conversationId: '50000000-0000-4000-8000-000000000001',
        parameters: {},
        principal,
        providerModelId: '20000000-0000-4000-8000-000000000001',
      },
      (event) => {
        events.push(event);
      },
    );

    expect(access.reserveDailyRequest).not.toHaveBeenCalled();
    expect(messages.finishIncomplete).toHaveBeenCalledWith(
      '30000000-0000-4000-8000-000000000001',
      expect.objectContaining({
        errorCode: 'CHAT_CONTEXT_LIMIT_EXCEEDED',
        status: 'failed',
      }),
    );
    expect(events).toContainEqual(
      expect.objectContaining({
        code: 'CHAT_CONTEXT_LIMIT_EXCEEDED',
        type: 'error',
      }),
    );
  });

  it('creates regeneration through the branch-specific repository path', async () => {
    const access = {
      assertModelAllowed: vi.fn(() => Promise.resolve()),
      reserveDailyRequest: vi.fn(),
    };
    const providers = {
      async acquire(this: { resolve: () => Promise<unknown> }) {
        return { runtime: await this.resolve(), release: releaseProvider };
      },
      resolve: vi.fn(() =>
        Promise.resolve({
          apiKey: 'secret',
          baseUrl: 'https://api.openai.com/v1',
          contextWindow: 1,
          modelId: 'gpt-test',
          providerModelId: '20000000-0000-4000-8000-000000000001',
          supportsImageInput: false,
          supportsWebSearch: false,
          template: providerTemplateById('openai')!,
        }),
      ),
    };
    const messages = {
      assertConversation: vi.fn(() => Promise.resolve()),
      beginRegeneration: vi.fn(() =>
        Promise.resolve({
          activateBranchOnComplete: true,
          assistantMessageId: '30000000-0000-4000-8000-000000000001',
          branchId: '60000000-0000-4000-8000-000000000001',
          context: [
            {
              content: 'context',
              id: '40000000-0000-4000-8000-000000000001',
              role: 'user',
            },
          ],
          contextTokenLimit: 100_000,
          imageAttachments: [],
          previousActiveBranchId: '70000000-0000-4000-8000-000000000001',
          systemPrompt: '',
          userMessageId: null,
        }),
      ),
      finishIncomplete: vi.fn(() => Promise.resolve()),
    };
    const summarization = {
      fitContext: vi.fn(() =>
        Promise.reject(new ContextSummarizationUnavailableError()),
      ),
    };
    const service = new ChatExecutionService(
      access as unknown as AccessService,
      { readImage: vi.fn() } as unknown as AttachmentsService,
      providers as unknown as ChatProviderService,
      messages as unknown as ChatMessagesRepository,
      summarization as unknown as SummarizationService,
    );

    await service.regenerate(
      {
        assistantMessageId: '80000000-0000-4000-8000-000000000001',
        conversationId: '50000000-0000-4000-8000-000000000001',
        parameters: {},
        principal,
        providerModelId: '20000000-0000-4000-8000-000000000001',
      },
      vi.fn(),
    );

    expect(messages.beginRegeneration).toHaveBeenCalledWith(
      principal,
      expect.objectContaining({
        assistantMessageId: '80000000-0000-4000-8000-000000000001',
      }),
    );
    expect(access.reserveDailyRequest).not.toHaveBeenCalled();
    expect(messages.finishIncomplete).toHaveBeenCalledWith(
      '30000000-0000-4000-8000-000000000001',
      expect.objectContaining({ errorCode: 'CHAT_CONTEXT_LIMIT_EXCEEDED' }),
    );
  });
});
