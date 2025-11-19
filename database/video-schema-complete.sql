-- ============================================
-- VIDEO GENERATION SYSTEM - COMPLETE SCHEMA
-- ============================================

-- Video Jobs (Pipeline principal)
CREATE TABLE IF NOT EXISTS video_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  prompt_supreme TEXT,
  script JSONB,
  status VARCHAR(50) DEFAULT 'pending',
  current_step VARCHAR(50),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  credits_cost DECIMAL(10, 2) DEFAULT 0,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ
);

-- Video Assets (arquivos gerados)
CREATE TABLE IF NOT EXISTS video_assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES video_jobs(id) ON DELETE CASCADE,
  asset_type VARCHAR(50) NOT NULL,
  provider VARCHAR(50),
  storage_path TEXT,
  storage_url TEXT,
  file_size BIGINT,
  duration DECIMAL(10, 3),
  quality VARCHAR(20) DEFAULT 'high',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- SmartClip AI (cortes virais)
CREATE TABLE IF NOT EXISTS smart_clips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES video_jobs(id) ON DELETE CASCADE,
  clip_path TEXT,
  clip_url TEXT,
  start_time DECIMAL(10, 3) NOT NULL,
  end_time DECIMAL(10, 3) NOT NULL,
  viral_score DECIMAL(5, 2) DEFAULT 0,
  emotion_detected VARCHAR(50),
  format VARCHAR(20) DEFAULT '16:9',
  subtitles JSONB DEFAULT '[]'::jsonb,
  thumbnail_url TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Credit Transactions
CREATE TABLE IF NOT EXISTS credit_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  transaction_type VARCHAR(50) NOT NULL,
  reference_id UUID,
  description TEXT,
  balance_before DECIMAL(10, 2),
  balance_after DECIMAL(10, 2),
  payment_intent_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Worker Logs (auditoria)
CREATE TABLE IF NOT EXISTS worker_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  worker_name VARCHAR(100) NOT NULL,
  job_id UUID REFERENCES video_jobs(id) ON DELETE SET NULL,
  log_level VARCHAR(20) NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Social Posts (agendamento)
CREATE TABLE IF NOT EXISTS social_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID REFERENCES video_jobs(id) ON DELETE CASCADE,
  clip_id UUID REFERENCES smart_clips(id) ON DELETE SET NULL,
  platform VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'scheduled',
  scheduled_at TIMESTAMPTZ,
  posted_at TIMESTAMPTZ,
  post_url TEXT,
  caption TEXT,
  hashtags TEXT[],
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Video Analytics
CREATE TABLE IF NOT EXISTS video_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES video_jobs(id) ON DELETE CASCADE,
  views INTEGER DEFAULT 0,
  likes INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  engagement_rate DECIMAL(5, 2) DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Learning Data (para auto-aprendizado)
CREATE TABLE IF NOT EXISTS learning_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES video_jobs(id) ON DELETE CASCADE,
  prompt_pattern TEXT,
  successful_patterns JSONB DEFAULT '{}'::jsonb,
  failed_patterns JSONB DEFAULT '{}'::jsonb,
  optimization_suggestions JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Update users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS video_preferences JSONB DEFAULT '{
  "style": "dark_cinematic",
  "aspect_ratio": "16:9",
  "fps": 24,
  "lip_sync_mode": "cinematic",
  "tts_voice": "default",
  "auto_smartclip": true,
  "auto_subtitles": true
}'::jsonb;

ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code VARCHAR(20) UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES users(id);

-- Update wallet to support credits
ALTER TABLE wallet ADD COLUMN IF NOT EXISTS credits DECIMAL(10, 2) DEFAULT 0;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_video_jobs_user_id ON video_jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_video_jobs_status ON video_jobs(status);
CREATE INDEX IF NOT EXISTS idx_video_jobs_created_at ON video_jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_video_assets_job_id ON video_assets(job_id);
CREATE INDEX IF NOT EXISTS idx_smart_clips_job_id ON smart_clips(job_id);
CREATE INDEX IF NOT EXISTS idx_smart_clips_viral_score ON smart_clips(viral_score DESC);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id ON credit_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_created_at ON credit_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_worker_logs_job_id ON worker_logs(job_id);
CREATE INDEX IF NOT EXISTS idx_worker_logs_created_at ON worker_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_worker_logs_level ON worker_logs(log_level);
CREATE INDEX IF NOT EXISTS idx_social_posts_user_id ON social_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_social_posts_status ON social_posts(status);
CREATE INDEX IF NOT EXISTS idx_social_posts_scheduled_at ON social_posts(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_video_analytics_job_id ON video_analytics(job_id);
CREATE INDEX IF NOT EXISTS idx_learning_data_job_id ON learning_data(job_id);

-- Triggers
CREATE TRIGGER update_video_jobs_updated_at BEFORE UPDATE ON video_jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_video_analytics_updated_at BEFORE UPDATE ON video_analytics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE video_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE smart_clips ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_data ENABLE ROW LEVEL SECURITY;

-- Video Jobs: Users can manage their own jobs
CREATE POLICY "Users can view own video jobs" ON video_jobs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own video jobs" ON video_jobs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own video jobs" ON video_jobs
  FOR UPDATE USING (auth.uid() = user_id);

-- Video Assets: Users can view assets from their jobs
CREATE POLICY "Users can view own video assets" ON video_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM video_jobs
      WHERE video_jobs.id = video_assets.job_id
      AND video_jobs.user_id = auth.uid()
    )
  );

-- Smart Clips: Users can view clips from their jobs
CREATE POLICY "Users can view own smart clips" ON smart_clips
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM video_jobs
      WHERE video_jobs.id = smart_clips.job_id
      AND video_jobs.user_id = auth.uid()
    )
  );

-- Credit Transactions: Users can view their own transactions
CREATE POLICY "Users can view own credit transactions" ON credit_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Social Posts: Users can manage their own posts
CREATE POLICY "Users can manage own social posts" ON social_posts
  FOR ALL USING (auth.uid() = user_id);

-- Video Analytics: Users can view analytics from their jobs
CREATE POLICY "Users can view own video analytics" ON video_analytics
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM video_jobs
      WHERE video_jobs.id = video_analytics.job_id
      AND video_jobs.user_id = auth.uid()
    )
  );

-- Learning Data: Service role only
CREATE POLICY "Service role can manage learning data" ON learning_data
  FOR ALL USING (true);

-- Worker Logs: Service role only
CREATE POLICY "Service role can manage worker logs" ON worker_logs
  FOR ALL USING (true);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE video_jobs;
ALTER PUBLICATION supabase_realtime ADD TABLE video_assets;
ALTER PUBLICATION supabase_realtime ADD TABLE smart_clips;
ALTER PUBLICATION supabase_realtime ADD TABLE social_posts;

-- Functions
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS VARCHAR(20) AS $$
BEGIN
  RETURN UPPER(SUBSTRING(MD5(RANDOM()::TEXT || NOW()::TEXT) FROM 1 FOR 8));
END;
$$ LANGUAGE plpgsql;

-- Auto-generate referral code for new users
CREATE OR REPLACE FUNCTION auto_generate_referral_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.referral_code IS NULL THEN
    NEW.referral_code := generate_referral_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_auto_referral_code
  BEFORE INSERT ON users
  FOR EACH ROW
  EXECUTE FUNCTION auto_generate_referral_code();

