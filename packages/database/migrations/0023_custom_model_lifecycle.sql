ALTER TABLE provider_models
  ADD COLUMN deleted_at timestamptz,
  ADD COLUMN is_customized boolean NOT NULL DEFAULT false,
  ADD CONSTRAINT provider_models_deleted_state_check
    CHECK (deleted_at IS NULL OR (NOT is_enabled AND NOT is_available));

ALTER TABLE provider_models DROP CONSTRAINT provider_models_connection_model_unique;
CREATE UNIQUE INDEX provider_models_connection_model_live_idx
  ON provider_models (provider_connection_id, model_id) WHERE deleted_at IS NULL;

CREATE TABLE provider_model_exclusions (
  provider_connection_id uuid NOT NULL REFERENCES provider_connections(id) ON DELETE CASCADE,
  model_id varchar(255) NOT NULL,
  PRIMARY KEY (provider_connection_id, model_id)
);
