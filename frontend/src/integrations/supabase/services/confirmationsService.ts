/**
 * Supabase Confirmations Service
 */

import { confirmRoadIssueMutation } from '../mutations/confirmRoadIssue';
import { confirmationQueries } from '../queries/confirmationQueries';

export const confirmationsService = {
  async confirmIssue(issueId: string, fingerprint?: string) {
    return confirmRoadIssueMutation(issueId, fingerprint);
  },

  async getConfirmations(issueId: string) {
    return confirmationQueries.getConfirmationsForIssue(issueId);
  },
};
