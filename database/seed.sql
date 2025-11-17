-- Seed VIP Tiers
INSERT INTO vip_tiers (name, level, price_monthly, price_yearly, features, max_signals_per_day, priority)
VALUES
  ('Free', 0, 0.00, 0.00, '["Basic signals", "Limited charts"]'::jsonb, 10, 0),
  ('Bronze', 1, 29.99, 299.99, '["Premium signals", "Advanced charts", "Email support"]'::jsonb, 50, 1),
  ('Silver', 2, 79.99, 799.99, '["VIP signals", "Real-time alerts", "Priority support", "Backtesting"]'::jsonb, 200, 2),
  ('Gold', 3, 149.99, 1499.99, '["Exclusive signals", "AI validation", "1-on-1 support", "Custom strategies"]'::jsonb, 500, 3),
  ('Platinum', 4, 299.99, 2999.99, '["All features", "White-glove service", "API access", "Private channel"]'::jsonb, -1, 4)
ON CONFLICT (name) DO NOTHING;

-- Seed XP Levels
INSERT INTO xp_levels (level, xp_required, rewards)
VALUES
  (1, 0, '["Welcome bonus"]'::jsonb),
  (2, 100, '["Bronze badge"]'::jsonb),
  (3, 300, '["Silver badge", "10% discount"]'::jsonb),
  (4, 600, '["Gold badge", "20% discount"]'::jsonb),
  (5, 1000, '["Platinum badge", "30% discount", "Free month"]'::jsonb),
  (6, 1500, '["Diamond badge", "40% discount"]'::jsonb),
  (7, 2200, '["Master badge", "50% discount"]'::jsonb),
  (8, 3000, '["Legend badge", "Lifetime 30% discount"]'::jsonb),
  (9, 4000, '["Elite badge", "Lifetime 50% discount"]'::jsonb),
  (10, 5000, '["Supreme badge", "Lifetime free"]'::jsonb)
ON CONFLICT (level) DO NOTHING;

-- Seed Strategies
INSERT INTO strategies (name, description, type, qsc_engine_config, is_active)
VALUES
  ('Scalping Pro', 'High-frequency scalping strategy for 1m-5m timeframes', 'scalping', '{"risk": 0.02, "max_positions": 3, "min_confidence": 0.75}'::jsonb, true),
  ('Swing Master', 'Swing trading strategy for 4h-1d timeframes', 'swing', '{"risk": 0.05, "max_positions": 2, "min_confidence": 0.80}'::jsonb, true),
  ('Day Trader', 'Day trading strategy for 15m-1h timeframes', 'day_trading', '{"risk": 0.03, "max_positions": 4, "min_confidence": 0.70}'::jsonb, true),
  ('Trend Follower', 'Trend following strategy for all timeframes', 'trend', '{"risk": 0.04, "max_positions": 3, "min_confidence": 0.72}'::jsonb, true),
  ('Breakout Hunter', 'Breakout detection strategy', 'breakout', '{"risk": 0.03, "max_positions": 5, "min_confidence": 0.68}'::jsonb, true)
ON CONFLICT DO NOTHING;

