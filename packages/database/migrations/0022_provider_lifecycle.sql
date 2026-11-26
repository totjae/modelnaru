ALTER TABLE provider_connections ADD COLUMN deleted_at timestamptz;

DROP INDEX provider_connections_name_unique_idx;
CREATE UNIQUE INDEX provider_connections_name_unique_idx
    ON provider_connections (lower(name)) WHERE deleted_at IS NULL;

ALTER TABLE provider_connections DROP CONSTRAINT provider_connections_auth_check;
ALTER TABLE provider_connections ADD CONSTRAINT provider_connections_auth_check CHECK (
    (deleted_at IS NULL AND (
        (auth_mode = 'none' AND credential_ciphertext IS NULL
            AND credential_nonce IS NULL AND credential_auth_tag IS NULL AND credential_hint IS NULL)
        OR (auth_mode = 'bearer' AND credential_ciphertext IS NOT NULL
            AND credential_nonce IS NOT NULL AND credential_auth_tag IS NOT NULL
            AND octet_length(credential_nonce) = 12 AND octet_length(credential_auth_tag) = 16)
    )) OR (deleted_at IS NOT NULL AND NOT is_enabled
        AND credential_ciphertext IS NULL AND credential_nonce IS NULL
        AND credential_auth_tag IS NULL AND credential_hint IS NULL)
);

CREATE TABLE provider_operations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_connection_id uuid NOT NULL REFERENCES provider_connections(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX provider_operations_connection_idx ON provider_operations(provider_connection_id);
