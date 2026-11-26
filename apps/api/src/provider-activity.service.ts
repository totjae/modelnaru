import { Injectable, type OnModuleInit } from '@nestjs/common';

import { DatabaseService } from './database.service.js';
import { ProviderNotFoundError } from './providers.repository.js';

/** Short registrations protect credentials without holding a DB connection during I/O.
 * The supported deployment has one API process; restart ends every prior request.
 */
@Injectable()
export class ProviderActivityService implements OnModuleInit {
  constructor(private readonly database: DatabaseService) {}

  async onModuleInit(): Promise<void> {
    await this.database.ready();
    await this.database.getClient()`DELETE FROM provider_operations`;
  }

  async acquire(input: { connectionId: string } | { modelId: string }) {
    const operationId = await this.database.getClient().begin(async (tx) => {
      const rows =
        'connectionId' in input
          ? await tx<{ id: string }[]>`
              SELECT id FROM provider_connections
              WHERE id = ${input.connectionId} AND deleted_at IS NULL
                AND is_enabled FOR UPDATE`
          : await tx<{ id: string }[]>`
              SELECT c.id FROM provider_connections c
              JOIN provider_models m ON m.provider_connection_id = c.id
              WHERE m.id = ${input.modelId} AND c.deleted_at IS NULL
                AND c.is_enabled AND c.status = 'ready'
                AND m.is_enabled AND m.is_available FOR UPDATE OF c`;
      if (!rows[0]) throw new ProviderNotFoundError();
      if ('modelId' in input) {
        const models = await tx<{ id: string }[]>`SELECT id FROM provider_models
          WHERE id = ${input.modelId} AND deleted_at IS NULL AND is_enabled AND is_available`;
        if (!models[0]) throw new ProviderNotFoundError();
      }
      const operations = await tx<{ id: string }[]>`
        INSERT INTO provider_operations (provider_connection_id)
        VALUES (${rows[0].id}) RETURNING id`;
      return operations[0]!.id;
    });
    return async () => {
      await this.database.getClient()`DELETE FROM provider_operations WHERE id = ${operationId}`;
    };
  }

  async using<T>(connectionId: string, callback: () => Promise<T>): Promise<T> {
    const release = await this.acquire({ connectionId });
    try {
      return await callback();
    } finally {
      await release();
    }
  }
}
