/**
 * Supabase Report Duplicate Mutation
 */

import { supabaseClient } from '../client/supabaseClient';

export async function reportDuplicateMutation(duplicateIssueId: string, canonicalIssueId: string): Promise<boolean> {
  const res = await supabaseClient.from('issue_status_history').insert({
    issue_id: duplicateIssueId,
    to_status: 'Rejected',
    note: `Marked as duplicate of ${canonicalIssueId}`,
    created_at: new Date().toISOString(),
  });
  return !res.error;
}
