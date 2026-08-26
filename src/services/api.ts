import { supabase } from '@/lib/supabase';
import type { Plan, Membership, Payment, Receipt, ActivationResult, VerificationResult } from '@/types';

export async function fetchPlans(): Promise<Plan[]> {
  const { data, error } = await supabase
    .from('plans')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Plan[];
}

export async function fetchAllPlans(): Promise<Plan[]> {
  const { data, error } = await supabase
    .from('plans')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Plan[];
}

export async function fetchMyMembership(): Promise<Membership | null> {
  const { data, error } = await supabase
    .from('memberships')
    .select('*, plan:plans(*)')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as Membership | null;
}

export async function fetchMyPayments(): Promise<Payment[]> {
  const { data, error } = await supabase
    .from('payments')
    .select('*, plan:plans(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Payment[];
}

export async function fetchReceipts(): Promise<Receipt[]> {
  const { data, error } = await supabase
    .from('receipts')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Receipt[];
}

export async function fetchReceiptByPayment(paymentId: string): Promise<Receipt | null> {
  const { data, error } = await supabase
    .from('receipts')
    .select('*')
    .eq('payment_id', paymentId)
    .maybeSingle();
  if (error) throw error;
  return data as Receipt | null;
}

/**
 * Activate a membership after VERIFIED payment.
 * In demo mode, the "verification" is the demo gateway returning success — the
 * client never self-activates on a frontend success message alone; this calls the
 * server-side activate_membership function which is the single source of truth.
 */
export async function activateMembership(
  userId: string,
  planId: string,
  amount: number,
  opts: { gateway?: string; gatewayPaymentId?: string; demo?: boolean } = {}
): Promise<ActivationResult> {
  const { data, error } = await supabase.rpc('activate_membership', {
    p_user: userId,
    p_plan_id: planId,
    p_amount: amount,
    p_gateway: opts.gateway ?? 'demo',
    p_gateway_payment_id: opts.gatewayPaymentId ?? null,
    p_demo: opts.demo ?? true,
  });
  if (error) throw error;
  if (!data || (data as unknown[]).length === 0) throw new Error('Activation returned no result');
  return (data as unknown as ActivationResult[])[0];
}

export async function renewMembership(
  membershipId: string,
  planId: string,
  amount: number,
  opts: { gateway?: string; gatewayPaymentId?: string; demo?: boolean } = {}
): Promise<ActivationResult> {
  const { data, error } = await supabase.rpc('renew_membership', {
    p_membership_id: membershipId,
    p_plan_id: planId,
    p_amount: amount,
    p_gateway: opts.gateway ?? 'demo',
    p_gateway_payment_id: opts.gatewayPaymentId ?? null,
    p_demo: opts.demo ?? true,
  });
  if (error) throw error;
  if (!data || (data as unknown[]).length === 0) throw new Error('Renewal returned no result');
  return (data as unknown as ActivationResult[])[0];
}

export async function verifyMembershipByMemberId(memberId: string): Promise<VerificationResult | null> {
  const { data, error } = await supabase.rpc('verify_membership_by_member_id', { p_member_id: memberId });
  if (error) throw error;
  if (!data || (data as unknown[]).length === 0) return null;
  return (data as unknown as VerificationResult[])[0] ?? null;
}

export async function verifyMembershipByToken(token: string): Promise<VerificationResult | null> {
  const { data, error } = await supabase.rpc('verify_membership_by_token', { p_token: token });
  if (error) throw error;
  if (!data || (data as unknown[]).length === 0) return null;
  return (data as unknown as VerificationResult[])[0] ?? null;
}

export async function updateProfileName(fullName: string, phone: string): Promise<void> {
  const { error } = await supabase.from('profiles').update({ full_name: fullName, phone, updated_at: new Date().toISOString() });
  if (error) throw error;
}

// ---------- admin ----------

export async function adminFetchAllProfiles(): Promise<{ id: string; full_name: string; phone: string; role: string; created_at: string }[]> {
  const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as never;
}

export async function adminFetchAllMemberships(): Promise<Membership[]> {
  const { data, error } = await supabase
    .from('memberships')
    .select('*, plan:plans(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Membership[];
}

export async function adminFetchAllPayments(): Promise<Payment[]> {
  const { data, error } = await supabase
    .from('payments')
    .select('*, plan:plans(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Payment[];
}

export async function adminUpsertPlan(plan: Partial<Plan> & { name: string; slug: string; price: number; duration_days: number }): Promise<Plan> {
  const payload = {
    name: plan.name,
    slug: plan.slug,
    price: plan.price,
    currency: plan.currency ?? 'INR',
    duration_days: plan.duration_days,
    tagline: plan.tagline ?? null,
    benefits: plan.benefits ?? [],
    is_popular: plan.is_popular ?? false,
    active: plan.active ?? true,
    sort_order: plan.sort_order ?? 0,
    updated_at: new Date().toISOString(),
  };
  if (plan.id) {
    const { data, error } = await supabase.from('plans').update(payload).eq('id', plan.id).select().single();
    if (error) throw error;
    return data as Plan;
  }
  const { data, error } = await supabase.from('plans').insert(payload).select().single();
  if (error) throw error;
  return data as Plan;
}

export async function adminTogglePlanActive(id: string, active: boolean): Promise<void> {
  const { error } = await supabase.from('plans').update({ active, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
}
