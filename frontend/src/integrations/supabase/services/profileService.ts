/**
 * Supabase Profile Service
 */

import { profileQueries } from '../queries/profileQueries';

export const profileService = {
  async getProfile(userId: string) {
    return profileQueries.getProfile(userId);
  },
};
