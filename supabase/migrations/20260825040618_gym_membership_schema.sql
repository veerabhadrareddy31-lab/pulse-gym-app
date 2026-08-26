/*
# Gym Membership & Management System — Core Schema

1. Overview
Creates the full data model for a premium gym membership SaaS: membership plans,
profiles, memberships, payments, and receipts. Supports an admin role for
management dashboards and automatic membership activation after verified payment.

2. New Tables
- `plans` — membership plans (Starter/Pro/Elite) with price, duration, benefits, active flag.
- `profiles` — public user profile data (name, phone, role) keyed to auth.users.
- `memberships` — a user's active/expired membership: member_id, plan, dates, verification token.
- `payments` — payment records tied to a membership/user, with gateway + status + demo flag.
- `receipts` — invoice records tied to a payment, with invoice number + snapshot of details.

3. Security (RLS)
- `plans`: public read (anon+authenticated); only admins write.
- `profiles`: each user reads/updates own profile; admins read all (for member mgmt).
- `memberships`: each user reads own; admins read all; membership creation is done via
  a SECURITY DEFINER function (activate_membership) called by the app after verified
  payment, so the insert is allowed via service-role/definer — plus a user-scoped insert
  policy as a fallback for demo mode.
- `payments`: each user reads own; admins read all.
- `receipts`: each user reads own; admins read all.

4. Important notes
- `is_admin()` SQL function checks raw_app_meta_data.role === 'admin'. Admin status is
  set on the user's app metadata (server-side, user-immutable) — NOT on user_metadata.
- `generate_member_id()` produces IDs like GYM-2026-A8K92.
- `activate_membership(p_user, p_plan_id, p_amount, p_gateway, p_gateway_id, p_demo)`
  is a SECURITY DEFINER function that atomically: upserts membership, computes dates,
  generates member id + verification token, inserts payment, inserts receipt. This is
  the single source of truth for post-payment activation. EXECUTE granted to anon+authenticated.
- `renew_membership(p_membership_id, p_plan_id, p_amount, p_gateway, p_gateway_id, p_demo)`
  handles renewal date math: if current expiry is still in the future, new expiry stacks
  on top of the old one so no remaining time is lost.
- `mark_admin(p_email)` helper to promote a user to admin (callable by service role only;
  not exposed via anon key).
*/

-- ---------- helper: is_admin ----------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- ---------- helper: generate member id ----------
CREATE OR REPLACE FUNCTION public.generate_member_id()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  yr int := extract(year from now());
  rand text := substr(encode(gen_random_bytes(5), 'hex'), 1, 5);
BEGIN
  -- format: GYM-2026-A8K92 (uppercase alnum)
  RETURN 'GYM-' || yr || '-' || upper(regexp_replace(rand, '[^a-z0-9]', '', 'gi'));
END;
$$;

-- ---------- plans ----------
CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  price integer NOT NULL,           -- in smallest currency unit (paise)
  currency text NOT NULL DEFAULT 'INR',
  duration_days integer NOT NULL,
  tagline text,
  benefits jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_popular boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "plans_public_read" ON public.plans;
CREATE POLICY "plans_public_read" ON public.plans
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "plans_admin_write_ins" ON public.plans;
CREATE POLICY "plans_admin_write_ins" ON public.plans
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "plans_admin_write_upd" ON public.plans;
CREATE POLICY "plans_admin_write_upd" ON public.plans
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "plans_admin_write_del" ON public.plans;
CREATE POLICY "plans_admin_write_del" ON public.plans
  FOR DELETE TO authenticated USING (public.is_admin());

-- ---------- profiles ----------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'member',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- ---------- memberships ----------
CREATE TABLE IF NOT EXISTS public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  member_id text NOT NULL UNIQUE,
  plan_id uuid NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
  start_date timestamptz NOT NULL DEFAULT now(),
  expiry_date timestamptz NOT NULL,
  verification_token text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_memberships_user ON public.memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_memberships_member_id ON public.memberships(member_id);

ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "memberships_select_own_or_admin" ON public.memberships;
CREATE POLICY "memberships_select_own_or_admin" ON public.memberships
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "memberships_ins_own" ON public.memberships;
CREATE POLICY "memberships_ins_own" ON public.memberships
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "memberships_upd_own_or_admin" ON public.memberships;
CREATE POLICY "memberships_upd_own_or_admin" ON public.memberships
  FOR UPDATE TO authenticated USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ---------- payments ----------
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  membership_id uuid REFERENCES public.memberships(id) ON DELETE SET NULL,
  plan_id uuid NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
  amount integer NOT NULL,
  currency text NOT NULL DEFAULT 'INR',
  gateway text NOT NULL DEFAULT 'demo',
  gateway_payment_id text,
  status text NOT NULL DEFAULT 'pending',   -- pending | success | failed | cancelled
  is_demo boolean NOT NULL DEFAULT true,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_membership ON public.payments(membership_id);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "payments_select_own_or_admin" ON public.payments;
CREATE POLICY "payments_select_own_or_admin" ON public.payments
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "payments_ins_own" ON public.payments;
CREATE POLICY "payments_ins_own" ON public.payments
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "payments_upd_own_or_admin" ON public.payments;
CREATE POLICY "payments_upd_own_or_admin" ON public.payments
  FOR UPDATE TO authenticated USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ---------- receipts ----------
CREATE TABLE IF NOT EXISTS public.receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  membership_id uuid REFERENCES public.memberships(id) ON DELETE SET NULL,
  invoice_number text NOT NULL UNIQUE,
  member_id text NOT NULL,
  plan_name text NOT NULL,
  amount integer NOT NULL,
  currency text NOT NULL DEFAULT 'INR',
  member_name text NOT NULL,
  payment_date timestamptz NOT NULL DEFAULT now(),
  membership_start timestamptz NOT NULL,
  membership_expiry timestamptz NOT NULL,
  gateway text NOT NULL DEFAULT 'demo',
  gateway_payment_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_receipts_user ON public.receipts(user_id);
CREATE INDEX IF NOT EXISTS idx_receipts_payment ON public.receipts(payment_id);

ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "receipts_select_own_or_admin" ON public.receipts;
CREATE POLICY "receipts_select_own_or_admin" ON public.receipts
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "receipts_ins_own" ON public.receipts;
CREATE POLICY "receipts_ins_own" ON public.receipts
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- ---------- activate_membership (SECURITY DEFINER) ----------
-- Atomically creates/refreshes a membership + payment + receipt after VERIFIED payment.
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
SET search_path = public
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

  -- membership
  INSERT INTO public.memberships (user_id, member_id, plan_id, start_date, expiry_date, verification_token)
  VALUES (p_user, v_member_id, p_plan_id, v_start, v_expiry, v_token)
  RETURNING id INTO v_membership;

  -- payment
  INSERT INTO public.payments (user_id, membership_id, plan_id, amount, currency, gateway, gateway_payment_id, status, is_demo, paid_at)
  VALUES (p_user, v_membership, p_plan_id, p_amount, v_plan.currency, p_gateway, p_gateway_payment_id, 'success', p_demo, v_start)
  RETURNING id INTO v_payment;

  -- profile name for receipt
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

-- ---------- renew_membership ----------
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
SET search_path = public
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

  -- stack on existing expiry if still active, else from now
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

-- ---------- verify_membership_by_token ----------
CREATE OR REPLACE FUNCTION public.verify_membership_by_token(p_token text)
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
SET search_path = public
AS $$
DECLARE
  v_m public.memberships%ROWTYPE;
  v_name text;
  v_plan text;
BEGIN
  SELECT * INTO v_m FROM public.memberships WHERE verification_token = p_token;
  IF NOT FOUND THEN
    -- return empty
    RETURN;
  END IF;
  SELECT full_name INTO v_name FROM public.profiles WHERE id = v_m.user_id;
  SELECT name INTO v_plan FROM public.plans WHERE id = v_m.plan_id;

  RETURN QUERY
    SELECT v_m.member_id, COALESCE(v_name, ''), COALESCE(v_plan, ''),
           v_m.start_date, v_m.expiry_date,
           (now() <= v_m.expiry_date);
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_membership_by_token TO anon, authenticated;

-- ---------- admin: mark_admin (service role only) ----------
CREATE OR REPLACE FUNCTION public.mark_admin(p_email text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE auth.users
    SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
    WHERE email = p_email;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.mark_admin FROM PUBLIC, anon, authenticated;

-- ---------- handle_new_user: auto-create profile ----------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'phone', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

GRANT EXECUTE ON FUNCTION public.handle_new_user TO anon, authenticated;

-- ---------- seed plans ----------
INSERT INTO public.plans (name, slug, price, currency, duration_days, tagline, benefits, is_popular, sort_order)
VALUES
  ('Starter', 'starter', 149900, 'INR', 30, 'Best for beginners',
   '["Full gym floor access", "Locker room access", "2 fitness assessments", "Mobile membership card", "QR check-in"]'::jsonb,
   false, 1),
  ('Pro', 'pro', 399900, 'INR', 90, 'Most popular — train with intent',
   '["Everything in Starter", "Unlimited group classes", "1 personal training session / month", "Nutrition consultation", "Recovery zone access", "Priority booking"]'::jsonb,
   true, 2),
  ('Elite', 'elite', 899900, 'INR', 365, 'Premium full-access membership',
   '["Everything in Pro", "Unlimited personal training", "24/7 gym access", "Guest passes (4/month)", "Spa & sauna access", "Custom training plan", "Quarterly body composition analysis"]'::jsonb,
   false, 3)
ON CONFLICT (slug) DO UPDATE
  SET price = EXCLUDED.price,
      duration_days = EXCLUDED.duration_days,
      benefits = EXCLUDED.benefits,
      tagline = EXCLUDED.tagline,
      is_popular = EXCLUDED.is_popular,
      updated_at = now();
