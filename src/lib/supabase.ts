import { createClient } from '@supabase/supabase-js';

// Get Supabase credentials from local storage or Vite environment
export const getSupabaseConfig = () => {
  const customUrl = localStorage.getItem('mypocket_supabase_url');
  const customKey = localStorage.getItem('mypocket_supabase_anon_key');

  const url = customUrl || import.meta.env.VITE_SUPABASE_URL || '';
  const anonKey = customKey || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  return { url, anonKey, isConfigured: Boolean(url && anonKey) };
};

export const createSupabaseClient = () => {
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;
  try {
    return createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      }
    });
  } catch (error) {
    console.warn('Failed to initialize Supabase client:', error);
    return null;
  }
};

export const supabase = createSupabaseClient();
