/**
 * Supabase Confirmation Queries
 */

import { supabaseClient } from '../client/supabaseClient';
import { Database } from '../types/database.types';

type ConfirmationRow = Database['public']['Tables']['issue_confirmations']['Row'];

export const confirmationQueries = {
  async getConfirmationsForIssue(issueId: string): Promise<ConfirmationRow[]> {
    const res = await supabaseClient.from('issue_confirmations').select('*');
    return (res.data || []).filter((c) => c.issue_id === issueId);
  },
};
