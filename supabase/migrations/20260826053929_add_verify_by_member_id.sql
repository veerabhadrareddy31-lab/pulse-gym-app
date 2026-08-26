-- Public lookup by Member ID (e.g. GYM-2026-56E21), mirrors verify_membership_by_token.
-- SECURITY DEFINER so anon can call it without RLS exposing other members' data.
-- Only returns the minimal fields needed for verification; nothing sensitive.

CREATE OR REPLACE FUNCTION public.verify_membership_by_member_id(p_member_id text)
RETURNS TABLE (
  member_id text,
  member_name text,
  plan_name text,
  start_date timestamptz,
  expiry_date timestamptz,
  is_active boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_membership public.memberships%ROWTYPE;
  v_plan_name text;
  v_member_name text;
BEGIN
  SELECT m.* INTO v_membership
  FROM public.memberships m
  WHERE m.member_id = upper(trim(p_member_id))
  ORDER BY m.created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  SELECT pl.name INTO v_plan_name FROM public.plans pl WHERE pl.id = v_membership.plan_id;
  SELECT p.full_name INTO v_member_name FROM public.profiles p WHERE p.id = v_membership.user_id;

  RETURN QUERY
    SELECT
      v_membership.member_id,
      COALESCE(v_member_name, ''),
      COALESCE(v_plan_name, ''),
      v_membership.start_date,
      v_membership.expiry_date,
      (now() <= v_membership.expiry_date);
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_membership_by_member_id TO anon, authenticated;