/**
 * Supabase Environment Configuration Loader
 * Safely loads Supabase credentials from Vite environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
 * Never exposes or accepts service-role keys in frontend code.
 * Falls back to offline demonstration mode gracefully if variables are not set.
 */

export interface SupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  isConfigured: boolean;
}

export function getSupabaseConfig(): SupabaseConfig {
  const metaEnv = typeof import.meta !== 'undefined' ? (import.meta as any).env : null;
  const envUrl = metaEnv?.VITE_SUPABASE_URL || '';
  const envKey = metaEnv?.VITE_SUPABASE_ANON_KEY || '';

  const isConfigured = Boolean(
    envUrl &&
    envKey &&
    envUrl !== 'YOUR_SUPABASE_PROJECT_URL' &&
    envKey !== 'YOUR_SUPABASE_ANON_KEY' &&
    envUrl.startsWith('https://')
  );

  return {
    supabaseUrl: envUrl || 'https://demo-project.supabase.co',
    supabaseAnonKey: envKey || 'demo-anon-key-placeholder',
    isConfigured,
  };
}
