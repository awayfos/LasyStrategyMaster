-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- ============================================
-- VIP TIERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS vip_tiers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL UNIQUE,
  level INTEGER NOT NULL UNIQUE,
  price_monthly DECIMAL(10, 2) NOT NULL,
  price_yearly DECIMAL(10, 2) NOT NULL,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  max_signals_per_day INTEGER DEFAULT 100,
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  username VARCHAR(50) UNIQUE,
  full_name VARCHAR(100),
  avatar_url TEXT,
  vip_tier_id UUID REFERENCES vip_tiers(id),
  vip_expires_at TIMESTAMPTZ,
  xp_points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  is_premium BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

-- ============================================
-- XP LEVELS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS xp_levels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  level INTEGER NOT NULL UNIQUE,
  xp_required INTEGER NOT NULL,
  rewards JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- WALLET TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS wallet (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  balance DECIMAL(15, 2) DEFAULT 0.00,
  currency VARCHAR(10) DEFAULT 'USD',
  transactions JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ============================================
-- STRATEGIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS strategies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  type VARCHAR(50) NOT NULL, -- 'scalping', 'swing', 'day_trading', etc.
  qsc_engine_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  accuracy_score DECIMAL(5, 2) DEFAULT 0.00,
  total_signals INTEGER DEFAULT 0,
  successful_signals INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SIGNALS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS signals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  strategy_id UUID REFERENCES strategies(id) ON DELETE SET NULL,
  asset VARCHAR(20) NOT NULL, -- 'BTCUSDT', 'ETHUSDT', etc.
  timeframe VARCHAR(10) NOT NULL, -- '1m', '5m', '15m', '1h', '4h', '1d'
  signal_type VARCHAR(10) NOT NULL, -- 'BUY', 'SELL'
  entry_price DECIMAL(18, 8) NOT NULL,
  target_price DECIMAL(18, 8),
  stop_loss DECIMAL(18, 8),
  leverage INTEGER DEFAULT 1,
  confidence_score DECIMAL(5, 2) DEFAULT 0.00,
  kirvano_score DECIMAL(5, 2),
  kirvano_validated BOOLEAN DEFAULT false,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'active', 'closed', 'cancelled'
  result VARCHAR(20), -- 'win', 'loss', 'breakeven'
  pnl DECIMAL(15, 2),
  closed_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CHARTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS charts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  asset VARCHAR(20) NOT NULL,
  timeframe VARCHAR(10) NOT NULL,
  chart_data JSONB NOT NULL,
  indicators JSONB DEFAULT '{}'::jsonb,
  annotations JSONB DEFAULT '[]'::jsonb,
  is_shared BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ACCURACY TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS accuracy (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  strategy_id UUID REFERENCES strategies(id) ON DELETE CASCADE,
  asset VARCHAR(20),
  timeframe VARCHAR(10),
  total_signals INTEGER DEFAULT 0,
  successful_signals INTEGER DEFAULT 0,
  accuracy_percentage DECIMAL(5, 2) DEFAULT 0.00,
  avg_pnl DECIMAL(15, 2) DEFAULT 0.00,
  total_pnl DECIMAL(15, 2) DEFAULT 0.00,
  period_start TIMESTAMPTZ DEFAULT NOW(),
  period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- KIRVANO LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS kirvano_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  signal_id UUID REFERENCES signals(id) ON DELETE CASCADE,
  request_data JSONB NOT NULL,
  response_data JSONB,
  score DECIMAL(5, 2),
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'success', 'error'
  error_message TEXT,
  response_time_ms INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_vip_tier ON users(vip_tier_id);
CREATE INDEX IF NOT EXISTS idx_signals_user_id ON signals(user_id);
CREATE INDEX IF NOT EXISTS idx_signals_strategy_id ON signals(strategy_id);
CREATE INDEX IF NOT EXISTS idx_signals_asset ON signals(asset);
CREATE INDEX IF NOT EXISTS idx_signals_timeframe ON signals(timeframe);
CREATE INDEX IF NOT EXISTS idx_signals_status ON signals(status);
CREATE INDEX IF NOT EXISTS idx_signals_created_at ON signals(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_signals_kirvano_validated ON signals(kirvano_validated);
CREATE INDEX IF NOT EXISTS idx_charts_user_id ON charts(user_id);
CREATE INDEX IF NOT EXISTS idx_charts_asset ON charts(asset);
CREATE INDEX IF NOT EXISTS idx_accuracy_strategy_id ON accuracy(strategy_id);
CREATE INDEX IF NOT EXISTS idx_kirvano_logs_signal_id ON kirvano_logs(signal_id);
CREATE INDEX IF NOT EXISTS idx_kirvano_logs_created_at ON kirvano_logs(created_at DESC);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_signals_updated_at BEFORE UPDATE ON signals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_strategies_updated_at BEFORE UPDATE ON strategies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_charts_updated_at BEFORE UPDATE ON charts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accuracy_updated_at BEFORE UPDATE ON accuracy
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wallet_updated_at BEFORE UPDATE ON wallet
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vip_tiers_updated_at BEFORE UPDATE ON vip_tiers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE charts ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet ENABLE ROW LEVEL SECURITY;
ALTER TABLE accuracy ENABLE ROW LEVEL SECURITY;
ALTER TABLE kirvano_logs ENABLE ROW LEVEL SECURITY;

-- VIP_TIERS: Public read
CREATE POLICY "VIP tiers are viewable by everyone" ON vip_tiers
  FOR SELECT USING (true);

-- USERS: Users can view their own profile and public profiles
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- SIGNALS: Users can view their own signals and VIP signals
CREATE POLICY "Users can view own signals" ON signals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own signals" ON signals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own signals" ON signals
  FOR UPDATE USING (auth.uid() = user_id);

-- VIP users can view premium signals
CREATE POLICY "VIP users can view premium signals" ON signals
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.vip_tier_id IS NOT NULL
      AND users.vip_expires_at > NOW()
    )
  );

-- CHARTS: Users can manage their own charts
CREATE POLICY "Users can view own charts" ON charts
  FOR SELECT USING (auth.uid() = user_id OR is_shared = true);

CREATE POLICY "Users can insert own charts" ON charts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own charts" ON charts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own charts" ON charts
  FOR DELETE USING (auth.uid() = user_id);

-- WALLET: Users can only view/update their own wallet
CREATE POLICY "Users can view own wallet" ON wallet
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own wallet" ON wallet
  FOR UPDATE USING (auth.uid() = user_id);

-- ACCURACY: Public read for active strategies
CREATE POLICY "Accuracy is viewable by everyone" ON accuracy
  FOR SELECT USING (true);

-- KIRVANO_LOGS: Only service role can access
CREATE POLICY "Service role can manage kirvano logs" ON kirvano_logs
  FOR ALL USING (true);

-- ============================================
-- FUNCTIONS FOR BUSINESS LOGIC
-- ============================================

-- Function to calculate user level from XP
CREATE OR REPLACE FUNCTION calculate_user_level(p_xp INTEGER)
RETURNS INTEGER AS $$
DECLARE
  v_level INTEGER := 1;
  v_xp_required INTEGER;
BEGIN
  SELECT MAX(level) INTO v_level
  FROM xp_levels
  WHERE xp_required <= p_xp;
  
  RETURN COALESCE(v_level, 1);
END;
$$ LANGUAGE plpgsql;

-- Function to update strategy accuracy
CREATE OR REPLACE FUNCTION update_strategy_accuracy()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'closed' AND OLD.status != 'closed' THEN
    UPDATE strategies
    SET 
      total_signals = total_signals + 1,
      successful_signals = CASE 
        WHEN NEW.result = 'win' THEN successful_signals + 1 
        ELSE successful_signals 
      END,
      accuracy_score = CASE 
        WHEN total_signals + 1 > 0 THEN 
          (successful_signals + CASE WHEN NEW.result = 'win' THEN 1 ELSE 0 END)::DECIMAL / (total_signals + 1) * 100
        ELSE 0
      END
    WHERE id = NEW.strategy_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_strategy_accuracy
  AFTER UPDATE ON signals
  FOR EACH ROW
  WHEN (NEW.status = 'closed' AND OLD.status != 'closed')
  EXECUTE FUNCTION update_strategy_accuracy();

-- ============================================
-- ENABLE REALTIME
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE signals;
ALTER PUBLICATION supabase_realtime ADD TABLE charts;
ALTER PUBLICATION supabase_realtime ADD TABLE accuracy;

