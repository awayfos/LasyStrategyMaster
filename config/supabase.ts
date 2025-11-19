import { createClient } from '@supabase/supabase-js'
import { createClientComponentClient, createServerComponentClient } from '@supabase/ssr'

// Types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          username: string | null
          full_name: string | null
          avatar_url: string | null
          vip_tier_id: string | null
          vip_expires_at: string | null
          xp_points: number
          level: number
          is_active: boolean
          is_premium: boolean
          created_at: string
          updated_at: string
          last_login: string | null
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      signals: {
        Row: {
          id: string
          user_id: string | null
          strategy_id: string | null
          asset: string
          timeframe: string
          signal_type: 'BUY' | 'SELL'
          entry_price: number
          target_price: number | null
          stop_loss: number | null
          leverage: number
          confidence_score: number
          kirvano_score: number | null
          kirvano_validated: boolean
          status: 'pending' | 'active' | 'closed' | 'cancelled'
          result: 'win' | 'loss' | 'breakeven' | null
          pnl: number | null
          closed_at: string | null
          metadata: Record<string, any>
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['signals']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['signals']['Insert']>
      }
      strategies: {
        Row: {
          id: string
          name: string
          description: string | null
          type: string
          qsc_engine_config: Record<string, any>
          is_active: boolean
          accuracy_score: number
          total_signals: number
          successful_signals: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['strategies']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['strategies']['Insert']>
      }
      charts: {
        Row: {
          id: string
          user_id: string | null
          asset: string
          timeframe: string
          chart_data: Record<string, any>
          indicators: Record<string, any>
          annotations: Record<string, any>[]
          is_shared: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['charts']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['charts']['Insert']>
      }
      accuracy: {
        Row: {
          id: string
          strategy_id: string | null
          asset: string | null
          timeframe: string | null
          total_signals: number
          successful_signals: number
          accuracy_percentage: number
          avg_pnl: number
          total_pnl: number
          period_start: string
          period_end: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['accuracy']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['accuracy']['Insert']>
      }
      kirvano_logs: {
        Row: {
          id: string
          signal_id: string | null
          request_data: Record<string, any>
          response_data: Record<string, any> | null
          score: number | null
          status: 'pending' | 'success' | 'error'
          error_message: string | null
          response_time_ms: number | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['kirvano_logs']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['kirvano_logs']['Insert']>
      }
      vip_tiers: {
        Row: {
          id: string
          name: string
          level: number
          price_monthly: number
          price_yearly: number
          features: string[]
          max_signals_per_day: number
          priority: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['vip_tiers']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['vip_tiers']['Insert']>
      }
      wallet: {
        Row: {
          id: string
          user_id: string
          balance: number
          currency: string
          transactions: Record<string, any>[]
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['wallet']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['wallet']['Insert']>
      }
      xp_levels: {
        Row: {
          id: string
          level: number
          xp_required: number
          rewards: string[]
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['xp_levels']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['xp_levels']['Insert']>
      }
    }
  }
}

// Environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client for client components (browser)
export function createSupabaseClient() {
  return createClientComponentClient<Database>()
}

// Client for server components and API routes
// This function works in both Server Components and API routes
// It uses createServerComponentClient which automatically handles cookies
export function createSupabaseServerClient() {
  // createServerComponentClient automatically gets cookies from the request context
  // It works in both Server Components and API routes
  return createServerComponentClient<Database>()
}

// Service role client (server-side only, bypasses RLS)
export function createSupabaseServiceClient() {
  if (!supabaseServiceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')
  }
  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

// Admin client (for workers and background tasks)
// Only create if service role key is available
export const supabaseAdmin = (() => {
  try {
    return createSupabaseServiceClient()
  } catch {
    // Return a mock client if service role key is not available
    return null as any
  }
})()

// Utility functions
export async function getUser(userId: string) {
  const supabase = createSupabaseServiceClient()
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) throw error
  return data
}

export async function getUserVipTier(userId: string) {
  const supabase = createSupabaseServiceClient()
  const { data, error } = await supabase
    .from('users')
    .select('vip_tier_id, vip_expires_at, vip_tiers(*)')
    .eq('id', userId)
    .single()
  
  if (error) throw error
  return data
}

export async function checkUserVipAccess(userId: string): Promise<boolean> {
  const user = await getUser(userId)
  if (!user.vip_tier_id) return false
  if (user.vip_expires_at && new Date(user.vip_expires_at) < new Date()) return false
  return true
}

