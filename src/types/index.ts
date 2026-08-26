export type Role = 'admin' | 'member';

export interface Plan {
  id: string;
  name: string;
  slug: string;
  price: number; // paise
  currency: string;
  duration_days: number;
  tagline: string | null;
  benefits: string[];
  is_popular: boolean;
  active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  member_id: string;
  plan_id: string;
  start_date: string;
  expiry_date: string;
  verification_token: string;
  created_at: string;
  plan?: Plan;
}

export interface Payment {
  id: string;
  user_id: string;
  membership_id: string | null;
  plan_id: string;
  amount: number;
  currency: string;
  gateway: string;
  gateway_payment_id: string | null;
  status: 'pending' | 'success' | 'failed' | 'cancelled';
  is_demo: boolean;
  paid_at: string | null;
  created_at: string;
  plan?: Plan;
}

export interface Receipt {
  id: string;
  payment_id: string;
  user_id: string;
  membership_id: string | null;
  invoice_number: string;
  member_id: string;
  plan_name: string;
  amount: number;
  currency: string;
  member_name: string;
  payment_date: string;
  membership_start: string;
  membership_expiry: string;
  gateway: string;
  gateway_payment_id: string | null;
  created_at: string;
}

export interface ActivationResult {
  membership_id: string;
  member_id: string;
  start_date: string;
  expiry_date: string;
  verification_token: string;
  payment_id: string;
  invoice_number: string;
}

export interface VerificationResult {
  member_id: string;
  member_name: string;
  plan_name: string;
  start_date: string;
  expiry_date: string;
  is_active: boolean;
}
