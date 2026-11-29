/**
 * Supabase Create Report Mutation
 */

import { supabaseClient } from '../client/supabaseClient';
import { Database } from '../types/database.types';

type InsertRoadIssue = Database['public']['Tables']['road_issues']['Insert'];
type RoadIssueRow = Database['public']['Tables']['road_issues']['Row'];

export async function createReportMutation(payload: InsertRoadIssue): Promise<RoadIssueRow | null> {
  const res = await supabaseClient.from('road_issues').insert(payload);
  return res.data;
}
