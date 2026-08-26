import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/context/ToastContext';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const { toast } = useToast();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast('Password must be at least 6 characters', 'error');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast('Password updated — please sign in', 'success');
      await supabase.auth.signOut();
      nav('/login', { replace: true });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not update password', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a new password for your PULSE account."
      footer={<Link to="/login" className="font-semibold text-brand-400 hover:text-brand-300">Back to login</Link>}
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="label-field" htmlFor="password">New password</label>
          <input id="password" type="password" autoComplete="new-password" required
            value={password} onChange={(e) => setPassword(e.target.value)}
            className="input-field" placeholder="At least 6 characters" />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </AuthLayout>
  );
}
