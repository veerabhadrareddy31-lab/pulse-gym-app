-- Fix: gen_random_bytes() lives in the "extensions" schema, but the
-- SECURITY DEFINER functions had search_path = public only, so they
-- could not resolve gen_random_bytes at call time → "Activation failed".
-- Recreate the affected functions with search_path = public, extensions.

CREATE OR REPLACE FUNCTION public.generate_member_id()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  yr int := extract(year from now());
  rand text := substr(encode(gen_random_bytes(5), 'hex'), 1, 5);
BEGIN
  RETURN 'GYM-' || yr || '-' || upper(regexp_replace(rand, '[^a-z0-9]', '', 'gi'));
END;
$$;

CREATE OR REPLACE FUNCTION public.activate_membership(
  p_user uuid,
  p_plan_id uuid,
  p_amount integer,
  p_gateway text DEFAULT 'demo',
  p_gateway_payment_id text DEFAULT NULL,
  p_demo boolean DEFAULT true
)
RETURNS TABLE (
  membership_id uuid,
  member_id text,
  start_date timestamptz,
  expiry_date timestamptz,
  verification_token text,
  payment_id uuid,
  invoice_number text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_plan public.plans%ROWTYPE;
  v_member_id text;
  v_token text;
  v_membership uuid;
  v_start timestamptz := now();
  v_expiry timestamptz;
  v_invoice text;
  v_payment uuid;
  v_name text;
BEGIN
  SELECT * INTO v_plan FROM public.plans WHERE id = p_plan_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Plan not found';
  END IF;

  v_member_id := public.generate_member_id();
  v_token     := encode(gen_random_bytes(24), 'hex');
  v_expiry    := v_start + make_interval(days => v_plan.duration_days);

  INSERT INTO public.memberships (user_id, member_id, plan_id, start_date, expiry_date, verification_token)
  VALUES (p_user, v_member_id, p_plan_id, v_start, v_expiry, v_token)
  RETURNING id INTO v_membership;

  INSERT INTO public.payments (user_id, membership_id, plan_id, amount, currency, gateway, gateway_payment_id, status, is_demo, paid_at)
  VALUES (p_user, v_membership, p_plan_id, p_amount, v_plan.currency, p_gateway, p_gateway_payment_id, 'success', p_demo, v_start)
  RETURNING id INTO v_payment;

  SELECT full_name INTO v_name FROM public.profiles WHERE id = p_user;
  v_name := COALESCE(v_name, '');

  v_invoice := 'INV-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 5));

  INSERT INTO public.receipts (
    payment_id, user_id, membership_id, invoice_number, member_id, plan_name, amount, currency,
    member_name, payment_date, membership_start, membership_expiry, gateway, gateway_payment_id
  ) VALUES (
    v_payment, p_user, v_membership, v_invoice, v_member_id, v_plan.name, p_amount, v_plan.currency,
    v_name, v_start, v_start, v_expiry, p_gateway, p_gateway_payment_id
  );

  RETURN QUERY
    SELECT v_membership, v_member_id, v_start, v_expiry, v_token, v_payment, v_invoice;
END;
$$;

GRANT EXECUTE ON FUNCTION public.activate_membership TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.renew_membership(
  p_membership_id uuid,
  p_plan_id uuid,
  p_amount integer,
  p_gateway text DEFAULT 'demo',
  p_gateway_payment_id text DEFAULT NULL,
  p_demo boolean DEFAULT true
)
RETURNS TABLE (
  membership_id uuid,
  member_id text,
  start_date timestamptz,
  expiry_date timestamptz,
  verification_token text,
  payment_id uuid,
  invoice_number text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_plan public.plans%ROWTYPE;
  v_existing public.memberships%ROWTYPE;
  v_token text;
  v_start timestamptz := now();
  v_expiry timestamptz;
  v_base timestamptz;
  v_payment uuid;
  v_invoice text;
  v_name text;
BEGIN
  SELECT * INTO v_existing FROM public.memberships WHERE id = p_membership_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Membership not found'; END IF;

  SELECT * INTO v_plan FROM public.plans WHERE id = p_plan_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Plan not found'; END IF;

  v_base := GREATEST(v_existing.expiry_date, v_start);
  v_expiry := v_base + make_interval(days => v_plan.duration_days);
  v_token  := encode(gen_random_bytes(24), 'hex');

  UPDATE public.memberships
    SET plan_id = p_plan_id,
        start_date = v_start,
        expiry_date = v_expiry,
        verification_token = v_token
  WHERE id = p_membership_id;

  INSERT INTO public.payments (user_id, membership_id, plan_id, amount, currency, gateway, gateway_payment_id, status, is_demo, paid_at)
  VALUES (v_existing.user_id, p_membership_id, p_plan_id, p_amount, v_plan.currency, p_gateway, p_gateway_payment_id, 'success', p_demo, v_start)
  RETURNING id INTO v_payment;

  SELECT full_name INTO v_name FROM public.profiles WHERE id = v_existing.user_id;
  v_name := COALESCE(v_name, '');

  v_invoice := 'INV-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 5));

  INSERT INTO public.receipts (
    payment_id, user_id, membership_id, invoice_number, member_id, plan_name, amount, currency,
    member_name, payment_date, membership_start, membership_expiry, gateway, gateway_payment_id
  ) VALUES (
    v_payment, v_existing.user_id, p_membership_id, v_invoice, v_existing.member_id, v_plan.name, p_amount, v_plan.currency,
    v_name, v_start, v_start, v_expiry, p_gateway, p_gateway_payment_id
  );

  RETURN QUERY
    SELECT p_membership_id, v_existing.member_id, v_start, v_expiry, v_token, v_payment, v_invoice;
END;
$$;

GRANT EXECUTE ON FUNCTION public.renew_membership TO anon, authenticated;