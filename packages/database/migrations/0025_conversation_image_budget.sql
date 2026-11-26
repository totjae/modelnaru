ALTER TABLE conversations ADD COLUMN image_token_estimate integer;
ALTER TABLE conversations DISABLE TRIGGER conversations_set_updated_at;
UPDATE conversations SET image_token_estimate = GREATEST(
  4096, (SELECT MAX(image_token_estimate) FROM provider_models)
);
ALTER TABLE conversations ENABLE TRIGGER conversations_set_updated_at;
ALTER TABLE conversations
  ALTER COLUMN image_token_estimate SET DEFAULT 4096,
  ALTER COLUMN image_token_estimate SET NOT NULL,
  ADD CONSTRAINT conversations_image_token_estimate_check CHECK (image_token_estimate >= 1024);
ALTER TABLE chat_jobs ADD COLUMN image_token_estimate_snapshot integer
  CHECK (image_token_estimate_snapshot IS NULL OR image_token_estimate_snapshot >= 1024);
