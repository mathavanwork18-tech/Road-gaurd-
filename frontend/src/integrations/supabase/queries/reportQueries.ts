/**
 * Supabase Report Queries
 */

import { supabaseClient } from '../client/supabaseClient';
import { Database } from '../types/database.types';

type RoadIssueRow = Database['public']['Tables']['road_issues']['Row'];

export const reportQueries = {
  async getReportById(id: string): Promise<RoadIssueRow | null> {
    const res = await supabaseClient.from('road_issues').select('*');
    return (res.data || []).find((r) => r.id === id) || null;
  },
};
