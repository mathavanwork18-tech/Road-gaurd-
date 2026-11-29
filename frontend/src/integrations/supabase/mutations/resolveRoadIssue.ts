/**
 * Supabase Resolve Road Issue Mutation
 */

import { supabaseClient } from '../client/supabaseClient';

export async function resolveRoadIssueMutation(issueId: string, officerName: string): Promise<boolean> {
  const res = await supabaseClient.from('road_issues').update({
    status: 'Resolved',
    resolved_at: new Date().toISOString(),
  });
  return !res.error;
}
