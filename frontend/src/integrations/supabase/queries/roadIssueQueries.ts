/**
 * Supabase Road Issue Queries
 * Encapsulates read queries for road problems, filters, and viewport bounding.
 */

import { supabaseClient } from '../client/supabaseClient';
import { Database } from '../types/database.types';

type RoadIssueRow = Database['public']['Tables']['road_issues']['Row'];

export const roadIssueQueries = {
  async getAllIssues(): Promise<RoadIssueRow[]> {
    const res = await supabaseClient.from('road_issues').select('*');
    return res.data || [];
  },

  async getPublicApprovedHazards(): Promise<RoadIssueRow[]> {
    const res = await supabaseClient.from('road_issues').select('*');
    return (res.data || []).filter((r) => r.is_public_approved);
  },
};
