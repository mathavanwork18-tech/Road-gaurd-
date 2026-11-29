/**
 * Supabase Profile Queries
 */

import { supabaseClient } from '../client/supabaseClient';
import { Database } from '../types/database.types';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];

export const profileQueries = {
  async getProfile(userId: string): Promise<ProfileRow | null> {
    const res = await supabaseClient.from('profiles').select('*');
    return (res.data || []).find((p) => p.id === userId) || null;
  },
};
