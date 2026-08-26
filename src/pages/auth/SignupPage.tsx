import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/context/ToastContext';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const { toast } = useToast();

  const planSlug = (loc.state as { planSlug?: string } | null)?.planSlug;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    if (password.length < 6) {
      toast('Password must be at least 6 characters', 'error');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name, phone } },
      });
      if (error) throw error;
      if (!data.session) {
        // email confirmation off — but guard: if no session, prompt login
        toast('Account created. Please log in.', 'success');
        nav('/login', { state: { planSlug } });
        return;
      }
      toast('Account created — welcome to PULSE!', 'success');
      nav(planSlug ? '/checkout' : '/dashboard', { state: planSlug ? { planSlug } : undefined, replace: true });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Signup failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start your membership journey in under a minute."
      footer={
        <>
          Already a member? <Link to="/login" state={planSlug ? { planSlug } : undefined} className="font-semibold text-brand-400 hover:text-brand-300">Sign in</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="label-field" htmlFor="name">Full name</label>
          <input id="name" type="text" autoComplete="name" required
            value={name} onChange={(e) => setName(e.target.value)}
            className="input-field" placeholder="Your name" />
        </div>
        <div>
          <label className="label-field" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" required
            value={email} onChange={(e) => setEmail(e.target.value)}
            className="input-field" placeholder="you@example.com" />
        </div>
        <div>
          <label className="label-field" htmlFor="phone">Phone number</label>
          <input id="phone" type="tel" autoComplete="tel"
            value={phone} onChange={(e) => setPhone(e.target.value)}
            className="input-field" placeholder="+91 98765 43210" />
        </div>
        <div>
          <label className="label-field" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="new-password" required
            value={password} onChange={(e) => setPassword(e.target.value)}
            className="input-field" placeholder="At least 6 characters" />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? 'Creating account…' : 'Create account'}
        </button>
        <p className="text-center text-xs text-ink-500">
          By signing up you agree to PULSE’s terms and privacy policy.
        </p>
      </form>
    </AuthLayout>
  );
}
