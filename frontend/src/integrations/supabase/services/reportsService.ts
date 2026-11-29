/**
 * Supabase Reports Service
 */

import { reportQueries } from '../queries/reportQueries';
import { createReportMutation } from '../mutations/createReport';

export const reportsService = {
  async getReport(id: string) {
    return reportQueries.getReportById(id);
  },

  async submitReport(data: any) {
    return createReportMutation(data);
  },
};
