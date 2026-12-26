import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare global {
  interface Window {
    __SKILLLOOP_CONFIG__?: { supabaseUrl?: string; supabaseAnonKey?: string };
  }
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

/**
 * Live accounts need two values: the project URL and the public anon key from the Supabase dashboard.
 * They can come from Vercel environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)
 * or from public/config.js. Never put the service_role key in either place.
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  if (typeof window === 'undefined') return null;
  const runtime = window.__SKILLLOOP_CONFIG__;
  const url = String(process.env.NEXT_PUBLIC_SUPABASE_URL || runtime?.supabaseUrl || '').trim();
  const anonKey = String(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || runtime?.supabaseAnonKey || '').trim();
  if (!url || !anonKey) return null;
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url.replace(/\/$/, ''))) return null;
  if (anonKey.length < 20) return null;
  return { url: url.replace(/\/$/, ''), anonKey };
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (typeof window === 'undefined') return null;
  const config = getSupabaseConfig();
  if (!config) return null;
  if (!cachedClient) {
    cachedClient = createClient(config.url, config.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  }
  return cachedClient;
}

/** Turn a Supabase error into a short line a student can act on. */
export function friendlyError(message: string): string {
  const text = message.toLowerCase();
  if (text.includes('invalid login credentials')) return 'That email and password do not match. Check them and try again.';
  if (text.includes('email not confirmed')) return 'Confirm your email first. Open the link we sent, then sign in.';
  if (text.includes('user already registered')) return 'An account with this email already exists. Sign in instead.';
  if (text.includes('password should be at least')) return 'Use a password with at least 6 characters.';
  if (text.includes('unable to validate email') || text.includes('invalid email')) return 'Enter a valid email address.';
  if (text.includes('rate limit') || text.includes('too many requests')) return 'Too many tries. Wait a minute and try again.';
  if (text.includes('not_enough_credits')) return 'You need at least 60 credits to unlock the project guide.';
  if (text.includes('already_unlocked')) return 'The project guide is already unlocked.';
  if (text.includes('not signed in')) return 'Sign in first.';
  if (text.includes('failed to fetch') || text.includes('network')) return 'Cannot reach the server. Check your connection and try again.';
  if (text.includes('function') && text.includes('does not exist')) return 'The database setup is not complete. Run supabase/setup.sql in Supabase.';
  return 'Something went wrong. Try again.';
}
