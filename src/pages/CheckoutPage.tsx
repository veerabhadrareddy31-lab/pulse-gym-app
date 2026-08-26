import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Lock, Check, CreditCard, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { fetchPlans, activateMembership } from '@/services/api';
import { formatCurrency, planDurationLabel } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Loader } from '@/components/ui';
import type { Plan, ActivationResult } from '@/types';

export default function CheckoutPage() {
  const { session, profile } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const loc = useLocation();

  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const state = loc.state as { planId?: string; planSlug?: string } | null;
  const [selectedId, setSelectedId] = useState<string | null>(state?.planId ?? null);

  useEffect(() => {
    fetchPlans()
      .then((p) => {
        setPlans(p);
        if (!selectedId) {
          const bySlug = p.find((x) => x.slug === state?.planSlug);
          if (bySlug) setSelectedId(bySlug.id);
        }
      })
      .catch(() => toast('Could not load plans', 'error'))
      .finally(() => setLoadingPlans(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = useMemo(() => plans.find((p) => p.id === selectedId) ?? null, [plans, selectedId]);

  useEffect(() => {
    if (!session) {
      nav('/login', { state: { from: '/checkout', planSlug: state?.planSlug } });
    }
  }, [session, nav, state?.planSlug]);

  if (!session) return null;

  // ---------- demo payment + verified activation ----------
  const runDemoPayment = async (mode: 'success' | 'failed' | 'cancelled') => {
    if (!selected || !session) return;
    setBusy(true);

    // Simulate a gateway round-trip. In production this would redirect to
    // Razorpay/Stripe and the webhook would call activate_membership. Here the
    // gateway "returns" a result we treat as verified for DEMO ONLY.
    const gatewayRef = `demo_${mode}_${Date.now()}`;
    await new Promise((r) => setTimeout(r, 1600));

    if (mode !== 'success') {
      toast(mode === 'failed' ? 'Payment failed (demo)' : 'Payment cancelled (demo)', 'error');
      setBusy(false);
      return;
    }

    if (!session?.user?.id) {
      toast('Your session has expired — please sign in again.', 'error');
      setBusy(false);
      nav('/login', { state: { from: '/checkout', planSlug: state?.planSlug }, replace: true });
      return;
    }
    if (!selected?.id) {
      toast('No plan selected — please choose a plan first.', 'error');
      setStep(1);
      setBusy(false);
      return;
    }

    try {
      const result: ActivationResult = await activateMembership(session.user.id, selected.id, selected.price, {
        gateway: 'demo',
        gatewayPaymentId: gatewayRef,
        demo: true,
      });
      if (!result?.membership_id || !result?.verification_token) {
        throw new Error('Activation returned incomplete data. Please try again.');
      }
      toast('Payment verified — membership activated!', 'success');
      nav('/payment-success', { state: { result, planName: selected.name }, replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Activation failed';
      toast(msg.includes('Plan not found') ? 'Selected plan could not be found. Please refresh and try again.' : msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <button onClick={() => nav(-1)} className="mb-6 inline-flex items-center gap-2 text-sm text-ink-400 hover:text-ink-100">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">Checkout</h1>
      <p className="mt-2 text-ink-400">Complete your membership purchase. Secure, instant activation.</p>

      {/* Stepper */}
      <div className="mt-8 flex items-center gap-3 text-sm">
        <StepDot n={1} active={step === 1} done={step > 1} label="Select plan" />
        <div className={`h-px w-10 ${step > 1 ? 'bg-brand-500' : 'bg-white/10'}`} />
        <StepDot n={2} active={step === 2} done={false} label="Payment" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Left: steps */}
        <div className="card-premium p-6">
          {loadingPlans ? (
            <Loader label="Loading plans…" />
          ) : step === 1 ? (
            <>
              <h2 className="text-lg font-semibold text-ink-100">Choose your membership</h2>
              <div className="mt-4 space-y-3">
                {plans.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all ${
                      selectedId === p.id
                        ? 'border-brand-500/50 bg-brand-500/[0.06]'
                        : 'border-white/[0.06] bg-ink-900/40 hover:border-white/15'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ink-100">{p.name}</span>
                        {p.is_popular && <span className="chip border border-brand-500/30 bg-brand-500/15 text-brand-300">Popular</span>}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-400">{planDurationLabel(p.duration_days)} · {p.tagline}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-lg font-bold text-white">{formatCurrency(p.price, p.currency)}</div>
                      {selectedId === p.id && <Check className="ml-auto mt-1 h-4 w-4 text-brand-400" />}
                    </div>
                  </button>
                ))}
              </div>
              <button
                disabled={!selected}
                onClick={() => setStep(2)}
                className="btn-primary mt-5 w-full"
              >
                Continue to payment <ArrowRight className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setStep(1)} className="mb-4 inline-flex items-center gap-2 text-sm text-ink-400 hover:text-ink-100">
                <ArrowLeft className="h-4 w-4" /> Change plan
              </button>
              <h2 className="text-lg font-semibold text-ink-100">Payment</h2>

              <div className="mt-4 rounded-xl border border-gold-400/20 bg-gold-400/[0.06] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-gold-300">
                  <ShieldCheck className="h-4 w-4" /> DEMO MODE
                </div>
                <p className="mt-1 text-xs text-ink-400">
                  No real charge is made. Simulate a verified payment to trigger automatic
                  membership activation. Production payments route through a secure gateway via
                  server-side webhooks.
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-ink-900/40 p-4">
                  <CreditCard className="h-5 w-5 text-ink-300" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-ink-100">Demo Card</div>
                    <div className="text-xs text-ink-400">4242 4242 4242 4242 · any expiry / CVV</div>
                  </div>
                  <Lock className="h-4 w-4 text-brand-400" />
                </div>
              </div>

              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                <button disabled={busy} onClick={() => runDemoPayment('success')} className="btn-primary">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Pay & Activate
                </button>
                <button disabled={busy} onClick={() => runDemoPayment('failed')} className="btn-ghost text-sm">
                  Simulate failure
                </button>
                <button disabled={busy} onClick={() => runDemoPayment('cancelled')} className="btn-ghost text-sm">
                  Simulate cancel
                </button>
              </div>
              <p className="mt-3 text-xs text-ink-500">
                Membership is activated only after the gateway returns a verified success result.
              </p>
            </>
          )}
        </div>

        {/* Right: order summary */}
        <aside className="card-premium h-fit p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Order summary</h2>
          {selected ? (
            <>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-ink-100">{selected.name}</div>
                  <div className="text-xs text-ink-400">{planDurationLabel(selected.duration_days)}</div>
                </div>
                <div className="font-display text-xl font-bold text-white">{formatCurrency(selected.price, selected.currency)}</div>
              </div>

              <ul className="mt-4 space-y-2 text-sm">
                {selected.benefits.slice(0, 4).map((b) => (
                  <li key={b} className="flex items-start gap-2 text-ink-300">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-400" /> {b}
                  </li>
                ))}
              </ul>

              <div className="my-5 h-px bg-white/[0.06]" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-400">Subtotal</span>
                <span className="text-ink-100">{formatCurrency(selected.price, selected.currency)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-sm">
                <span className="text-ink-400">Tax</span>
                <span className="text-ink-100">Included</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <span className="font-semibold text-ink-100">Total</span>
                <span className="font-display text-2xl font-bold text-white">{formatCurrency(selected.price, selected.currency)}</span>
              </div>

              <div className="mt-5 rounded-xl bg-ink-900/50 p-3 text-xs text-ink-400">
                <div className="font-medium text-ink-200">Billed to</div>
                <div className="mt-1">{profile?.full_name || session.user.email}</div>
                <div>{session.user.email}</div>
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-ink-400">Select a plan to see pricing.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

function StepDot({ n, active, done, label }: { n: number; active: boolean; done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
          done ? 'bg-brand-500 text-ink-950' : active ? 'bg-brand-500/20 text-brand-300 ring-1 ring-brand-500/40' : 'bg-white/[0.04] text-ink-400'
        }`}
      >
        {done ? <Check className="h-3.5 w-3.5" /> : n}
      </span>
      <span className={active || done ? 'text-ink-100' : 'text-ink-400'}>{label}</span>
    </div>
  );
}
