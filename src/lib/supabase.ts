import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Optional Supabase client for the shared leaderboard.
 *
 * KidLoco works fully without it: scores then live in localStorage only.
 * To enable the shared board, set VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY (anon/publishable key only — never service_role)
 * and run supabase/schema.sql in the Supabase SQL editor.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null

export const supabaseConfigured = supabase !== null
