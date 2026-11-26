import { describe, expect, it, vi } from 'vitest';

import type { ProviderCredentialService } from '../src/provider-credentials.js';
import type { ProviderDiscoveryService } from '../src/provider-discovery.js';
import type { ProvidersRepository } from '../src/providers.repository.js';
import { ProviderModelReadOnlyError } from '../src/providers.repository.js';
import type { ProviderActivityService } from '../src/provider-activity.service.js';
import {
  type ProviderError,
  ProvidersService,
} from '../src/providers.service.js';

const audit = { actorId: 'admin:admin', ipHash: null };

describe('ProvidersService', () => {
  it('returns a distinct forbidden error for builtin model identity mutation', async () => {
    const repository = {
      deleteModel: () => Promise.reject(new ProviderModelReadOnlyError()),
    };
    const service = new ProvidersService(
      repository as unknown as ProvidersRepository,
      {} as ProviderCredentialService,
      {} as ProviderDiscoveryService,
      {} as ProviderActivityService,
    );
    await expect(service.deleteModel('builtin', audit)).rejects.toMatchObject({
      code: 'PROVIDER_MODEL_READ_ONLY',
      status: 403,
    });
  });
  it('rotates a builtin key atomically with its name, preserves a blank key and refuses masks', async () => {
    const repository = {
      findCustom: vi.fn(() => Promise.resolve(undefined)),
      findCredential: vi.fn((): Promise<{ templateId: string } | undefined> =>
        Promise.resolve({ templateId: 'openai' }),
      ),
      update: vi.fn(() =>
        Promise.resolve({
          id: 'connection',
          name: 'Renamed',
          kind: 'builtin',
        }),
      ),
    };
    const encrypted = {
      ciphertext: Buffer.from('encrypted'),
      nonce: Buffer.alloc(12),
      authTag: Buffer.alloc(16),
    };
    const credentials = { encrypt: vi.fn(() => Promise.resolve(encrypted)) };
    const discovery = { discover: vi.fn() };
    const service = new ProvidersService(
      repository as unknown as ProvidersRepository,
      credentials as unknown as ProviderCredentialService,
      discovery as unknown as ProviderDiscoveryService,
      {} as ProviderActivityService,
    );
    const result = await service.update(
      'connection',
      { name: 'Renamed', apiKey: 'sk-fixture-rotation' },
      audit,
    );
    expect(repository.update).toHaveBeenLastCalledWith(
      'connection',
      { name: 'Renamed', credential: encrypted, credentialHint: 'tion' },
      audit,
    );
    expect(JSON.stringify(result)).not.toContain('sk-fixture-rotation');
    expect(discovery.discover).not.toHaveBeenCalled();
    await service.update(
      'connection',
      { name: 'Renamed again', apiKey: '   ' },
      audit,
    );
    expect(repository.update).toHaveBeenLastCalledWith(
      'connection',
      { name: 'Renamed again' },
      audit,
    );
    expect(credentials.encrypt).toHaveBeenCalledTimes(1);
    await expect(
      service.update('connection', { apiKey: '••••1234' }, audit),
    ).rejects.toMatchObject({ code: 'PROVIDER_INPUT_INVALID' });
    expect(repository.update).toHaveBeenCalledTimes(2);
    repository.findCredential.mockResolvedValueOnce(undefined);
    await expect(
      service.update('deleted', { authMode: 'none' }, audit),
    ).rejects.toMatchObject({ code: 'PROVIDER_NOT_FOUND' });
  });
  it('tests discovery and only passes encrypted credentials to persistence', async () => {
    const repository = {
      create: vi.fn((input: unknown) => {
        void input;
        return Promise.resolve({ id: 'connection' });
      }),
    };
    const credentials = {
      encrypt: vi.fn(() =>
        Promise.resolve({
          authTag: Buffer.alloc(16),
          ciphertext: Buffer.from('ciphertext'),
          nonce: Buffer.alloc(12),
        }),
      ),
    };
    const discovery = {
      discoverCustom: vi.fn(),
      discover: vi.fn(() =>
        Promise.resolve([
          {
            contextWindow: null,
            displayName: null,
            id: 'model-1',
            maxOutputTokens: null,
            metadata: {},
          },
        ]),
      ),
    };
    const service = new ProvidersService(
      repository as unknown as ProvidersRepository,
      credentials as unknown as ProviderCredentialService,
      discovery,
      {} as ProviderActivityService,
    );

    await service.create(
      {
        apiKey: 'plaintext-provider-key',
        configuration: {},
        name: 'Gateway',
        templateId: 'llm-gateway',
      },
      audit,
    );

    expect(discovery.discover).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'llm-gateway' }),
      'plaintext-provider-key',
      'https://api.llmgateway.io/v1',
    );
    const persisted = repository.create.mock.calls[0]?.[0];
    expect(JSON.stringify(persisted)).not.toContain('plaintext-provider-key');
    expect(persisted).toMatchObject({
      credentialHint: '-key',
      templateId: 'llm-gateway',
    });
  });

  it('rejects a catalog entry that is not available for registration', async () => {
    const service = new ProvidersService(
      {} as ProvidersRepository,
      {} as ProviderCredentialService,
      {} as ProviderDiscoveryService,
      {} as ProviderActivityService,
    );
    await expect(
      service.create(
        {
          apiKey: 'provider-key',
          configuration: {},
          name: 'Bedrock',
          templateId: 'bedrock',
        },
        audit,
      ),
    ).rejects.toMatchObject({
      code: 'PROVIDER_TEMPLATE_UNAVAILABLE',
      status: 422,
    } satisfies Partial<ProviderError>);
  });
});
