import { useState, type FormEvent } from 'react';
import { Loader2, User } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { updateProfileName } from '@/services/api';

export default function ProfilePage() {
  const { profile, session, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setBusy(true);
    try {
      await updateProfileName(name, phone);
      await refreshProfile();
      toast('Profile updated', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout>
      <h1 className="font-display text-3xl font-bold text-white">Profile</h1>
      <p className="mt-1 text-ink-400">Update your personal information.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <div className="card-premium p-6">
          <div className="flex flex-col items-center text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-brand-500/15 text-2xl font-bold text-brand-300">
              {(name || 'U').slice(0, 1).toUpperCase()}
            </div>
            <p className="mt-3 font-semibold text-ink-100">{name || 'Member'}</p>
            <p className="text-sm text-ink-400">{session?.user.email}</p>
          </div>
        </div>

        <form onSubmit={submit} className="card-premium space-y-5 p-6">
          <div>
            <label className="label-field" htmlFor="name">Full name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="input-field" placeholder="Your name" />
          </div>
          <div>
            <label className="label-field" htmlFor="email">Email</label>
            <input id="email" value={session?.user.email ?? ''} disabled className="input-field opacity-60" />
          </div>
          <div>
            <label className="label-field" htmlFor="phone">Phone</label>
            <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" placeholder="+91 98765 43210" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <User className="h-4 w-4" />}
            {busy ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
