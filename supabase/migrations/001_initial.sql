-- Cars table (seeded from JSON)
CREATE TABLE IF NOT EXISTS cars (
  id TEXT PRIMARY KEY,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  variant TEXT NOT NULL,
  price_lakh NUMERIC NOT NULL,
  fuel_type TEXT NOT NULL,
  transmission TEXT NOT NULL,
  mileage_kmpl NUMERIC NOT NULL,
  engine_cc INTEGER NOT NULL,
  safety_stars INTEGER NOT NULL,
  body_type TEXT NOT NULL,
  use_case_tags TEXT[] NOT NULL,
  user_rating NUMERIC NOT NULL,
  review_count INTEGER NOT NULL,
  user_reviews JSONB NOT NULL,
  range_km INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Shortlists (supports both anonymous and authenticated users)
CREATE TABLE IF NOT EXISTS shortlists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id TEXT,
  car_id TEXT REFERENCES cars(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unique_user_car UNIQUE(user_id, car_id),
  CONSTRAINT unique_session_car UNIQUE(session_id, car_id)
);

-- User preference signals
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id TEXT,
  preferences JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- LangGraph conversation checkpoints
CREATE TABLE IF NOT EXISTS agent_checkpoints (
  thread_id TEXT NOT NULL,
  checkpoint_id TEXT NOT NULL,
  parent_id TEXT,
  checkpoint JSONB NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (thread_id, checkpoint_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_cars_body_type ON cars(body_type);
CREATE INDEX IF NOT EXISTS idx_cars_fuel_type ON cars(fuel_type);
CREATE INDEX IF NOT EXISTS idx_cars_price ON cars(price_lakh);
CREATE INDEX IF NOT EXISTS idx_cars_safety ON cars(safety_stars);
CREATE INDEX IF NOT EXISTS idx_cars_make ON cars(make);
CREATE INDEX IF NOT EXISTS idx_shortlists_session ON shortlists(session_id);
CREATE INDEX IF NOT EXISTS idx_shortlists_user ON shortlists(user_id);
CREATE INDEX IF NOT EXISTS idx_checkpoints_thread ON agent_checkpoints(thread_id);
CREATE INDEX IF NOT EXISTS idx_preferences_session ON user_preferences(session_id);
CREATE INDEX IF NOT EXISTS idx_preferences_user ON user_preferences(user_id);

-- Row Level Security
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE shortlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_checkpoints ENABLE ROW LEVEL SECURITY;

-- Cars are readable by everyone
CREATE POLICY "Cars are publicly readable" ON cars
  FOR SELECT USING (true);

-- Shortlists: users can manage their own (by user_id or session_id)
CREATE POLICY "Users can view own shortlists" ON shortlists
  FOR SELECT USING (
    auth.uid() = user_id OR session_id = current_setting('app.session_id', true)
  );

CREATE POLICY "Users can insert own shortlists" ON shortlists
  FOR INSERT WITH CHECK (
    auth.uid() = user_id OR session_id IS NOT NULL
  );

CREATE POLICY "Users can delete own shortlists" ON shortlists
  FOR DELETE USING (
    auth.uid() = user_id OR session_id = current_setting('app.session_id', true)
  );

-- Preferences: users manage their own
CREATE POLICY "Users can manage own preferences" ON user_preferences
  FOR ALL USING (
    auth.uid() = user_id OR session_id = current_setting('app.session_id', true)
  );

-- Checkpoints: accessible by session
CREATE POLICY "Checkpoints accessible by thread" ON agent_checkpoints
  FOR ALL USING (true);
