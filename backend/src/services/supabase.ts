import { createClient } from '@supabase/supabase-js'
import { config } from '@/config/index.js'

// Client with anon key for general operations
export const supabase = createClient(
  config.supabase.url,
  config.supabase.anonKey
)

// Admin client with service role key for privileged operations
export const supabaseAdmin = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)