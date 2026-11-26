ALTER TABLE provider_models ADD COLUMN reasoning_config jsonb
  CHECK (reasoning_config IS NULL OR jsonb_typeof(reasoning_config) = 'object');
ALTER TABLE chat_jobs ADD COLUMN model_reasoning_snapshot jsonb
  CHECK (model_reasoning_snapshot IS NULL OR jsonb_typeof(model_reasoning_snapshot) = 'object');
