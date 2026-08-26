import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Check, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Loader, EmptyState, StatusBadge } from '@/components/ui';
import { fetchPlans, fetchMyMembership, renewMembership } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatCurrency, planDurationLabel, formatDate, isMembershipActive, daysRemaining } from '@/lib/format';
import type { Membership, Plan, ActivationResult } from '@/types';

export default function RenewPage() {
  const { session } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();

  const [membership, setMembership] = useState<Membership | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([fetchMyMembership(), fetchPlans()])
      .then(([m, p]) => {
        setMembership(m);
        setPlans(p);
        if (m) setSelectedId(m.plan_id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const selected = useMemo(() => plans.find((p) => p.id === selectedId) ?? null, [plans, selectedId]);

  const doRenew = async () => {
    if (!selected || !membership || !session) return;
    setBusy(true);
    const gatewayRef = `demo_renew_${Date.now()}`;
    await new Promise((r) => setTimeout(r, 1400));
    try {
      const result: ActivationResult = await renewMembership(membership.id, selected.id, selected.price, {
        gateway: 'demo',
        gatewayPaymentId: gatewayRef,
        demo: true,
      });
      toast('Membership renewed successfully!', 'success');
      nav('/payment-success', { state: { result, planName: selected.name }, replace: true });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Renewal failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout>
      <h1 className="font-display text-3xl font-bold text-white">Renew Membership</h1>
      <p className="mt-1 text-ink-400">Extend your membership. Remaining time is preserved when you renew early.</p>

      {loading ? (
        <Loader label="Loading…" className="mt-8" />
      ) : !membership ? (
        <EmptyState
          title="No membership to renew"
          description="Choose a plan to get started."
          action={<button onClick={() => nav('/checkout')} className="btn-primary">Choose a plan</button>}
        />
      ) : (
        <>
          <div className="mt-6 card-premium p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-ink-400">Current membership</p>
                <p className="mt-1 font-semibold text-ink-100">{membership.plan?.name ?? '—'} · {membership.member_id}</p>
                <p className="text-xs text-ink-400">Expires {formatDate(membership.expiry_date)}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge active={isMembershipActive(membership.expiry_date)} />
                {isMembershipActive(membership.expiry_date) && (
                  <span className="text-sm text-ink-400">{daysRemaining(membership.expiry_date)} days left</span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Select a plan</h2>
            {plans.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all ${
                  selectedId === p.id ? 'border-brand-500/50 bg-brand-500/[0.06]' : 'border-white/[0.06] bg-ink-900/40 hover:border-white/15'
                }`}
              >
                <div>
                  <span className="font-semibold text-ink-100">{p.name}</span>
                  <span className="ml-2 text-xs text-ink-400">{planDurationLabel(p.duration_days)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-lg font-bold text-white">{formatCurrency(p.price, p.currency)}</span>
                  {selectedId === p.id && <Check className="h-4 w-4 text-brand-400" />}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-gold-400/20 bg-gold-400/[0.06] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-gold-300">
              <ShieldCheck className="h-4 w-4" /> DEMO MODE
            </div>
            <p className="mt-1 text-xs text-ink-400">
              No real charge. Renewing early stacks new time on top of your current expiry.
            </p>
          </div>

          <div className="mt-6 flex gap-3">
            <button onClick={() => nav('/dashboard')} className="btn-ghost text-sm">
              <ArrowLeft className="h-4 w-4" /> Cancel
            </button>
            <button disabled={!selected || busy} onClick={doRenew} className="btn-primary text-sm">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {busy ? 'Processing…' : 'Pay & Renew'}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
