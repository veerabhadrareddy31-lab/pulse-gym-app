import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/context/ToastContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const { toast } = useToast();

  const from = (loc.state as { from?: string } | null)?.from;
  const planSlug = (loc.state as { planSlug?: string } | null)?.planSlug;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast('Welcome back!', 'success');
      // Redirect: plan-aware checkout, explicit from-route, or dashboard
      if (planSlug) {
        nav('/checkout', { state: { planSlug }, replace: true });
      } else {
        nav(from ?? '/dashboard', { replace: true });
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Login failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your membership dashboard."
      footer={
        <>
          New to PULSE? <Link to="/signup" className="font-semibold text-brand-400 hover:text-brand-300">Create an account</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="label-field" htmlFor="email">Email</label>
          <input
            id="email" type="email" autoComplete="email" required
            value={email} onChange={(e) => setEmail(e.target.value)}
            className="input-field" placeholder="you@example.com"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label-field mb-0" htmlFor="password">Password</label>
            <Link to="/forgot-password" className="text-xs text-ink-400 hover:text-brand-400">Forgot?</Link>
          </div>
          <input
            id="password" type="password" autoComplete="current-password" required
            value={password} onChange={(e) => setPassword(e.target.value)}
            className="input-field mt-2" placeholder="••••••••"
          />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
}
