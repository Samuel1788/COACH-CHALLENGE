import { createClient } from '@supabase/supabase-js';

// Public values only (anon key). Row Level Security in the database
// decides what this key is allowed to read or write.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

// When the env variables are missing (e.g. first local run) we export null
// and the UI shows a setup notice instead of crashing.
export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;
