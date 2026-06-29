
-- Extend debates
ALTER TABLE public.debates
  ADD COLUMN IF NOT EXISTS mode text NOT NULL DEFAULT 'practice',
  ADD COLUMN IF NOT EXISTS round integer,
  ADD COLUMN IF NOT EXISTS won boolean;

-- =================== achievements (catalog) ===================
CREATE TABLE public.achievements (
  code text PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT 'trophy',
  xp_reward integer NOT NULL DEFAULT 0,
  criteria jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.achievements TO authenticated, anon;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "achievements readable by all" ON public.achievements FOR SELECT USING (true);

INSERT INTO public.achievements (code, title, description, icon, xp_reward, criteria) VALUES
  ('first_debate','First Debate','Complete your first debate.','sparkles',25,'{"debates":1}'),
  ('streak_5','5-Day Streak','Practice 5 days in a row.','flame',50,'{"streak":5}'),
  ('streak_30','30-Day Streak','Practice 30 days in a row.','flame',300,'{"streak":30}'),
  ('perfect_score','Perfect Score','Score 90+ in any debate.','star',100,'{"min_score":90}'),
  ('no_fallacies','Clean Logic','Finish a debate with 95+ logic score.','brain',75,'{"min_logic":95}'),
  ('debate_winner_10','Debate Winner x10','Win 10 debates.','crown',150,'{"wins":10}'),
  ('arena_diamond','Diamond Strategist','Reach Diamond rank in Arena.','gem',500,'{"rank":"diamond"}'),
  ('interview_ace','Interview Ace','Score 85+ in an interview.','briefcase',100,'{"min_interview":85}'),
  ('speech_master','Speech Master','Score 85+ on a speech.','mic',100,'{"min_speech":85}'),
  ('survival_5','Survivor','Reach round 5 in Survival mode.','shield',150,'{"survival_rounds":5}');

-- =================== user_achievements ===================
CREATE TABLE public.user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL REFERENCES public.achievements(code) ON DELETE CASCADE,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, code)
);
GRANT SELECT, INSERT, DELETE ON public.user_achievements TO authenticated;
GRANT ALL ON public.user_achievements TO service_role;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own unlocks" ON public.user_achievements FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =================== xp_events ===================
CREATE TABLE public.xp_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source text NOT NULL,
  amount integer NOT NULL,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX xp_events_user_created_idx ON public.xp_events(user_id, created_at DESC);
GRANT SELECT, INSERT ON public.xp_events TO authenticated;
GRANT ALL ON public.xp_events TO service_role;
ALTER TABLE public.xp_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own xp events" ON public.xp_events FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =================== streaks ===================
CREATE TABLE public.streaks (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  current integer NOT NULL DEFAULT 0,
  longest integer NOT NULL DEFAULT 0,
  last_active_date date,
  shields integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.streaks TO authenticated;
GRANT ALL ON public.streaks TO service_role;
ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own streak" ON public.streaks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =================== daily_challenges ===================
CREATE TABLE public.daily_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL UNIQUE,
  topic text NOT NULL,
  category text NOT NULL,
  prompt text NOT NULL,
  xp_bonus integer NOT NULL DEFAULT 50,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.daily_challenges TO authenticated;
GRANT SELECT ON public.daily_challenges TO anon;
GRANT ALL ON public.daily_challenges TO service_role;
ALTER TABLE public.daily_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "challenges readable" ON public.daily_challenges FOR SELECT USING (true);
CREATE POLICY "challenges insertable by authed" ON public.daily_challenges FOR INSERT TO authenticated WITH CHECK (true);

-- =================== user_daily_challenges ===================
CREATE TABLE public.user_daily_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id uuid NOT NULL REFERENCES public.daily_challenges(id) ON DELETE CASCADE,
  completed_at timestamptz NOT NULL DEFAULT now(),
  score integer,
  UNIQUE (user_id, challenge_id)
);
GRANT SELECT, INSERT ON public.user_daily_challenges TO authenticated;
GRANT ALL ON public.user_daily_challenges TO service_role;
ALTER TABLE public.user_daily_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own challenge completions" ON public.user_daily_challenges FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =================== arena_stats ===================
CREATE TABLE public.arena_stats (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  rank_points integer NOT NULL DEFAULT 0,
  wins integer NOT NULL DEFAULT 0,
  losses integer NOT NULL DEFAULT 0,
  current_rank text NOT NULL DEFAULT 'bronze',
  tournament_progress jsonb NOT NULL DEFAULT '{}'::jsonb,
  survival_best integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.arena_stats TO authenticated;
GRANT ALL ON public.arena_stats TO service_role;
ALTER TABLE public.arena_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own arena" ON public.arena_stats FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =================== interview_sessions ===================
CREATE TABLE public.interview_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mode text NOT NULL,
  role_target text,
  status text NOT NULL DEFAULT 'active',
  transcript jsonb NOT NULL DEFAULT '[]'::jsonb,
  scores jsonb,
  feedback jsonb,
  overall_score integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.interview_sessions TO authenticated;
GRANT ALL ON public.interview_sessions TO service_role;
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own interviews" ON public.interview_sessions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER interview_sessions_touch BEFORE UPDATE ON public.interview_sessions FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =================== speech_sessions ===================
CREATE TABLE public.speech_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scenario text NOT NULL,
  transcript text NOT NULL,
  scores jsonb,
  feedback jsonb,
  improved_speech text,
  overall_score integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.speech_sessions TO authenticated;
GRANT ALL ON public.speech_sessions TO service_role;
ALTER TABLE public.speech_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own speeches" ON public.speech_sessions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =================== learning_paths ===================
CREATE TABLE public.learning_paths (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  week_plan jsonb NOT NULL,
  current_week integer NOT NULL DEFAULT 1,
  generated_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_paths TO authenticated;
GRANT ALL ON public.learning_paths TO service_role;
ALTER TABLE public.learning_paths ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own path" ON public.learning_paths FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =================== award_xp function + streak update ===================
CREATE OR REPLACE FUNCTION public.award_xp(_user_id uuid, _source text, _amount integer, _meta jsonb DEFAULT '{}'::jsonb)
RETURNS TABLE (new_xp integer, new_level integer, streak_current integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_xp integer;
  v_level integer;
  v_streak integer;
  v_last date;
  v_today date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  INSERT INTO public.xp_events(user_id, source, amount, meta) VALUES (_user_id, _source, _amount, _meta);

  UPDATE public.profiles
    SET xp = COALESCE(xp,0) + _amount,
        level = GREATEST(1, FLOOR((COALESCE(xp,0) + _amount) / 200.0)::int + 1),
        updated_at = now()
    WHERE id = _user_id
    RETURNING xp, level INTO v_xp, v_level;

  -- streak
  INSERT INTO public.streaks(user_id, current, longest, last_active_date, shields)
    VALUES (_user_id, 1, 1, v_today, 1)
    ON CONFLICT (user_id) DO NOTHING;

  SELECT current, last_active_date INTO v_streak, v_last FROM public.streaks WHERE user_id = _user_id;

  IF v_last IS NULL OR v_last < v_today THEN
    IF v_last = v_today - 1 THEN
      v_streak := v_streak + 1;
    ELSIF v_last IS NULL OR v_last < v_today - 1 THEN
      -- consume shield if exactly one day skipped
      IF v_last = v_today - 2 THEN
        UPDATE public.streaks SET shields = GREATEST(0, shields - 1) WHERE user_id = _user_id AND shields > 0;
        v_streak := v_streak + 1;
      ELSE
        v_streak := 1;
      END IF;
    END IF;
    UPDATE public.streaks
      SET current = v_streak,
          longest = GREATEST(longest, v_streak),
          last_active_date = v_today,
          updated_at = now()
      WHERE user_id = _user_id;
    -- profile.streak mirror
    UPDATE public.profiles SET streak = v_streak WHERE id = _user_id;
  END IF;

  RETURN QUERY SELECT v_xp, v_level, v_streak;
END;
$$;

GRANT EXECUTE ON FUNCTION public.award_xp(uuid, text, integer, jsonb) TO authenticated, service_role;

-- Backfill streak rows for existing users
INSERT INTO public.streaks(user_id) SELECT id FROM public.profiles ON CONFLICT DO NOTHING;
INSERT INTO public.arena_stats(user_id) SELECT id FROM public.profiles ON CONFLICT DO NOTHING;

-- handle_new_user: also seed streaks & arena
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  INSERT INTO public.user_preferences (user_id) VALUES (NEW.id);
  INSERT INTO public.streaks (user_id) VALUES (NEW.id);
  INSERT INTO public.arena_stats (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$;
