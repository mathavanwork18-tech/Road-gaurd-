/**
 * Supabase Update Report Status Mutation
 */

import { supabaseClient } from '../client/supabaseClient';
import { Database } from '../types/database.types';

type UpdateRoadIssue = Database['public']['Tables']['road_issues']['Update'];
type RoadIssueRow = Database['public']['Tables']['road_issues']['Row'];

export async function updateReportStatusMutation(
  issueId: string,
  patch: UpdateRoadIssue
): Promise<RoadIssueRow | null> {
  const res = await supabaseClient.from('road_issues').update(patch);
  return res.data;
}
