/**
 * Supabase Map Queries
 * Encapsulates geographic queries bounded by viewport and proximity.
 */

import { roadIssueQueries } from './roadIssueQueries';
import { Database } from '../types/database.types';

type RoadIssueRow = Database['public']['Tables']['road_issues']['Row'];

export const mapQueries = {
  async getIssuesInBounds(
    minLat: number,
    maxLat: number,
    minLng: number,
    maxLng: number
  ): Promise<RoadIssueRow[]> {
    const all = await roadIssueQueries.getAllIssues();
    return all.filter(
      (r) =>
        r.latitude >= minLat &&
        r.latitude <= maxLat &&
        r.longitude >= minLng &&
        r.longitude <= maxLng
    );
  },
};
