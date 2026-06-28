
CREATE TABLE public.debates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  topic TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  personality TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  logic_score INTEGER,
  communication_score INTEGER,
  accuracy_score INTEGER,
  overall_score INTEGER,
  evaluation JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.debates TO authenticated;
GRANT ALL ON public.debates TO service_role;
ALTER TABLE public.debates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own debates" ON public.debates FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.debate_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  debate_id UUID NOT NULL REFERENCES public.debates(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.debate_messages TO authenticated;
GRANT ALL ON public.debate_messages TO service_role;
ALTER TABLE public.debate_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own debate messages" ON public.debate_messages FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_debate_messages_debate_id ON public.debate_messages(debate_id, created_at);
CREATE INDEX idx_debates_user ON public.debates(user_id, created_at DESC);

CREATE TRIGGER trg_debates_updated_at BEFORE UPDATE ON public.debates
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
