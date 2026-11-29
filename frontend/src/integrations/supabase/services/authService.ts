/**
 * Modular Supabase Authentication Service
 * Fully segregated from map rendering and public citizen workflows.
 * Citizens can view maps and file reports anonymously without being forced to log in.
 * Authentication is provided modularly for authorized police/officer dashboards.
 */

import { supabaseClient } from '../client/supabaseClient';

export interface AuthUserState {
  id: string;
  email: string;
  role: 'citizen' | 'police' | 'admin';
}

export const authService = {
  async getCurrentUser(): Promise<AuthUserState | null> {
    const { data } = await supabaseClient.auth.getUser();
    const user = data?.user as any;
    if (!user) return null;
    return {
      id: user.id,
      email: user.email || '',
      role: 'citizen',
    };
  },

  async signOut(): Promise<void> {
    await supabaseClient.auth.signOut();
  },

  isAuthenticated(): boolean {
    return false; // Public-first default
  },
};
