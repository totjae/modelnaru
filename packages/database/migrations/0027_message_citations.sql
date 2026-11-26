ALTER TABLE messages ADD COLUMN citations jsonb NOT NULL DEFAULT '{"sources":[],"truncated":false}'::jsonb;
ALTER TABLE chat_jobs ADD COLUMN citations jsonb NOT NULL DEFAULT '{"sources":[],"truncated":false}'::jsonb;
ALTER TABLE messages ADD CONSTRAINT messages_citations_check CHECK (
  jsonb_typeof(citations)='object' AND jsonb_typeof(citations->'sources')='array'
  AND jsonb_array_length(citations->'sources')<=24 AND jsonb_typeof(citations->'truncated')='boolean'
  AND citations ? 'sources' AND citations ? 'truncated' AND octet_length(citations::text)<=24576
);
ALTER TABLE chat_jobs ADD CONSTRAINT chat_jobs_citations_check CHECK (
  jsonb_typeof(citations)='object' AND jsonb_typeof(citations->'sources')='array'
  AND jsonb_array_length(citations->'sources')<=24 AND jsonb_typeof(citations->'truncated')='boolean'
  AND citations ? 'sources' AND citations ? 'truncated' AND octet_length(citations::text)<=24576
);
