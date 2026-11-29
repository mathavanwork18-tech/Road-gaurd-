/**
 * Supabase Road Issues Service
 */

import { roadIssueQueries } from '../queries/roadIssueQueries';
import { createReportMutation } from '../mutations/createReport';
import { updateReportStatusMutation } from '../mutations/updateReportStatus';
import { Database } from '../types/database.types';

type InsertRoadIssue = Database['public']['Tables']['road_issues']['Insert'];

export const roadIssuesService = {
  async getIssues() {
    return roadIssueQueries.getAllIssues();
  },

  async createIssue(payload: InsertRoadIssue) {
    return createReportMutation(payload);
  },

  async updateStatus(id: string, status: any) {
    return updateReportStatusMutation(id, { status });
  },
};
