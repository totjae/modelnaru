CREATE TABLE chat_comparisons (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_message_id uuid NOT NULL,
    first_assistant_message_id uuid NOT NULL,
    second_assistant_message_id uuid NOT NULL,
    chosen_message_id uuid,
    cancel_requested boolean NOT NULL DEFAULT false,
    input_token_limit integer NOT NULL CHECK (input_token_limit > 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (user_message_id, conversation_id) REFERENCES messages(id, conversation_id) ON DELETE CASCADE,
    FOREIGN KEY (first_assistant_message_id, conversation_id) REFERENCES messages(id, conversation_id) ON DELETE CASCADE,
    FOREIGN KEY (second_assistant_message_id, conversation_id) REFERENCES messages(id, conversation_id) ON DELETE CASCADE,
    FOREIGN KEY (chosen_message_id, conversation_id) REFERENCES messages(id, conversation_id) ON DELETE CASCADE,
    CHECK (first_assistant_message_id <> second_assistant_message_id),
    CHECK (chosen_message_id IS NULL OR chosen_message_id IN (first_assistant_message_id, second_assistant_message_id))
);
CREATE INDEX chat_comparisons_conversation_idx ON chat_comparisons(conversation_id,created_at DESC,id DESC);
ALTER TABLE chat_jobs ADD COLUMN comparison_id uuid REFERENCES chat_comparisons(id) ON DELETE CASCADE,
    ADD COLUMN comparison_index smallint,
    ADD CONSTRAINT chat_jobs_comparison_check CHECK (
        (comparison_id IS NULL AND comparison_index IS NULL)
        OR (comparison_id IS NOT NULL AND comparison_index IS NOT NULL AND comparison_index IN (0,1))
    ),
    ADD CONSTRAINT chat_jobs_comparison_unique UNIQUE (comparison_id,comparison_index);
ALTER TABLE chat_jobs DROP CONSTRAINT chat_jobs_status_check;
ALTER TABLE chat_jobs ADD CONSTRAINT chat_jobs_status_check CHECK (status IN ('queued','pending','streaming','completed','failed','cancelled'));
ALTER TABLE chat_jobs DROP CONSTRAINT chat_jobs_terminal_check;
ALTER TABLE chat_jobs ADD CONSTRAINT chat_jobs_terminal_check CHECK (
    (status IN ('queued','pending','streaming') AND finished_at IS NULL)
    OR (status IN ('completed','failed','cancelled') AND finished_at IS NOT NULL)
);
ALTER TABLE chat_jobs ADD CONSTRAINT chat_jobs_queued_comparison_check CHECK (status <> 'queued' OR (comparison_id IS NOT NULL AND comparison_index=1));
CREATE UNIQUE INDEX chat_jobs_queued_user_idx ON chat_jobs(user_id) WHERE user_id IS NOT NULL AND status='queued';
CREATE UNIQUE INDEX chat_jobs_queued_guest_idx ON chat_jobs(guest_id) WHERE guest_id IS NOT NULL AND status='queued';
