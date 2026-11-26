ALTER TABLE conversation_branches ADD COLUMN is_archived boolean NOT NULL DEFAULT false;

CREATE TABLE message_attachment_links (
  message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  attachment_id uuid NOT NULL REFERENCES attachments(id) ON DELETE CASCADE,
  PRIMARY KEY (message_id, attachment_id)
);
CREATE INDEX message_attachment_links_attachment_idx ON message_attachment_links(attachment_id);

CREATE VIEW message_attachment_references AS
  SELECT message_id, id AS attachment_id FROM attachments WHERE message_id IS NOT NULL
  UNION
  SELECT message_id, attachment_id FROM message_attachment_links;
