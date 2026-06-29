
DROP POLICY IF EXISTS "challenges insertable by authed" ON public.daily_challenges;
CREATE POLICY "challenges insertable today only" ON public.daily_challenges
  FOR INSERT TO authenticated
  WITH CHECK (date = (now() AT TIME ZONE 'UTC')::date);

-- award_xp: lock down so users cannot credit arbitrary accounts
REVOKE ALL ON FUNCTION public.award_xp(uuid, text, integer, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.award_xp(uuid, text, integer, jsonb) TO service_role;

-- Provide a safe wrapper for the signed-in user
CREATE OR REPLACE FUNCTION public.award_self_xp(_source text, _amount integer, _meta jsonb DEFAULT '{}'::jsonb)
RETURNS TABLE (new_xp integer, new_level integer, streak_current integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF _amount < 0 OR _amount > 1000 THEN RAISE EXCEPTION 'invalid amount'; END IF;
  RETURN QUERY SELECT * FROM public.award_xp(uid, _source, _amount, _meta);
END;
$$;
REVOKE ALL ON FUNCTION public.award_self_xp(text, integer, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.award_self_xp(text, integer, jsonb) TO authenticated, service_role;
