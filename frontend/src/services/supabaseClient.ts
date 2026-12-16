import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

// On Vercel deployments, route Supabase HTTP requests through the same-origin /supabase rewrite
// to avoid ISP-level DNS blocks on *.supabase.co domains.
const supabaseUrl =
  typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')
    ? `${window.location.origin}/supabase`
    : rawSupabaseUrl;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
