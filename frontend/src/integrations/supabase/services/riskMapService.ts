/**
 * Supabase Risk Map Service
 */

import { mapQueries } from '../queries/mapQueries';

export const riskMapService = {
  async getIssuesInViewport(minLat: number, maxLat: number, minLng: number, maxLng: number) {
    return mapQueries.getIssuesInBounds(minLat, maxLat, minLng, maxLng);
  },
};
