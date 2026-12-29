import type { SupabaseClient } from '@supabase/supabase-js'

const env = (import.meta as any).env

const url = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && key)

let clientPromise: Promise<SupabaseClient | null> | null = null

/** Loads the Supabase SDK only when auth or cloud data is actually needed. */
export function getSupabase(): Promise<SupabaseClient | null> {
  if (!url || !key) return Promise.resolve(null)
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url, key))
  return clientPromise
}
