export interface User {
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
  vip_tiers?: VipTier
  wallet?: Wallet
}

export interface VipTier {
  id: string
  name: string
  level: number
  price_monthly: number
  price_yearly: number
  features: string[]
  max_signals_per_day: number
  priority: number
}

export interface Signal {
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
  strategies?: Strategy
  users?: User
}

export interface Strategy {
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

export interface Chart {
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

export interface Accuracy {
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

export interface Wallet {
  id: string
  user_id: string
  balance: number
  currency: string
  transactions: Record<string, any>[]
  created_at: string
  updated_at: string
}

export interface XpLevel {
  id: string
  level: number
  xp_required: number
  rewards: string[]
  created_at: string
}

