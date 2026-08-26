import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, MailCheck } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/context/ToastContext';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
      toast('Reset link sent — check your inbox', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not send reset link', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot password"
      subtitle="Enter your email and we’ll send you a reset link."
      footer={<Link to="/login" className="font-semibold text-brand-400 hover:text-brand-300">Back to login</Link>}
    >
      {sent ? (
        <div className="rounded-2xl border border-brand-500/30 bg-brand-500/[0.08] p-6 text-center">
          <MailCheck className="mx-auto h-8 w-8 text-brand-400" />
          <p className="mt-3 text-sm text-ink-200">
            If an account exists for <span className="font-semibold text-white">{email}</span>, a reset link is on its way.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="label-field" htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required
              value={email} onChange={(e) => setEmail(e.target.value)}
              className="input-field" placeholder="you@example.com" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
