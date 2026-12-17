import { localAdapter } from './localAdapter'
import { createSupabaseAdapter } from './supabaseAdapter'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const adapter = url && key ? createSupabaseAdapter(url, key) : localAdapter
export const usingDatabase = adapter.name === 'supabase'
