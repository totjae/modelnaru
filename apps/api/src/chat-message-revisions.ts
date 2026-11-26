import { randomUUID } from 'node:crypto';
import type { DatabaseTransaction } from '@modelnaru/database';

// The caller must hold the owned conversation's row lock and verify its revision.
export async function forkBeforeUserMessage(
  sql: DatabaseTransaction,
  conversationId: string,
  activeBranchId: string,
  messageId: string,
) {
  const [target] = await sql<{ id: string; content: string }[]>`
    WITH RECURSIVE path AS (
      SELECT id,parent_branch_id,forked_from_message_id,NULL::integer AS before_sequence
      FROM conversation_branches WHERE id=${activeBranchId} AND conversation_id=${conversationId}
      UNION ALL
      SELECT parent.id,parent.parent_branch_id,parent.forked_from_message_id,
        LEAST(child.before_sequence,fork.sequence_number)
      FROM path child JOIN conversation_branches parent ON parent.id=child.parent_branch_id AND parent.conversation_id=${conversationId}
      JOIN messages fork ON fork.id=child.forked_from_message_id AND fork.conversation_id=${conversationId}
    )
    SELECT m.id,m.content FROM messages m JOIN path ON path.id=m.branch_id
    WHERE m.id=${messageId} AND m.conversation_id=${conversationId} AND m.role='user' AND m.status='completed'
      AND (path.before_sequence IS NULL OR m.sequence_number<path.before_sequence)
  `;
  if (!target) return null;
  const branchId = randomUUID();
  await sql`INSERT INTO conversation_branches(id,conversation_id,parent_branch_id,forked_from_message_id)
    VALUES(${branchId},${conversationId},${activeBranchId},${messageId})`;
  await sql`UPDATE conversation_branches SET is_archived=true WHERE id=${activeBranchId} AND conversation_id=${conversationId}`;
  await sql`UPDATE conversations SET active_branch_id=${branchId}, settings_revision=settings_revision+1,
    title_status=CASE WHEN title_status='pending' THEN 'none' ELSE title_status END
    WHERE id=${conversationId}`;
  await sql`UPDATE conversation_title_tasks SET status='cancelled',finished_at=now() WHERE conversation_id=${conversationId} AND status='pending'`;
  await sql`UPDATE usage_events SET status='cancelled',completed_at=now() WHERE conversation_id=${conversationId} AND operation_type='title' AND status='pending'`;
  return { branchId, target };
}
