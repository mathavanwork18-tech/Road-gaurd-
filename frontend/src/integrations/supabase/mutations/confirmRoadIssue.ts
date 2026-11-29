/**
 * Supabase Confirm Road Issue Mutation
 */

import { supabaseClient } from '../client/supabaseClient';

export async function confirmRoadIssueMutation(issueId: string, fingerprint?: string): Promise<boolean> {
  const res = await supabaseClient.from('issue_confirmations').insert({
    issue_id: issueId,
    client_fingerprint: fingerprint || 'anonymous-citizen',
    confirmed_at: new Date().toISOString(),
  });
  return !res.error;
}
