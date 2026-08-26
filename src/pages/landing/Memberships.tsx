import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Crown, Star, ArrowRight } from 'lucide-react';
import { fetchPlans } from '@/services/api';
import { formatCurrency, planDurationLabel } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { Loader } from '@/components/ui';
import type { Plan } from '@/types';

export function Memberships() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const { session } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    fetchPlans()
      .then(setPlans)
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, []);

  const handleJoin = (plan: Plan) => {
    if (!session) {
      nav('/signup', { state: { planSlug: plan.slug } });
    } else {
      nav('/checkout', { state: { planId: plan.id } });
    }
  };

  return (
    <section id="memberships" className="relative py-24 sm:py-28">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="section-eyebrow mb-4 justify-center">Membership plans</div>
          <h2 className="font-display text-4xl font-bold leading-tight text-white text-balance sm:text-5xl">
            Choose your level of commitment
          </h2>
          <p className="mt-4 text-lg text-ink-400">
            Transparent pricing. No hidden fees. Cancel anytime — though you won’t want to.
          </p>
        </div>

        {loading ? (
          <Loader label="Loading plans…" className="py-16" />
        ) : (
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {plans.map((plan, i) => (
              <article
                key={plan.id}
                className={`relative flex flex-col rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-2 ${
                  plan.is_popular
                    ? 'border-brand-500/40 bg-gradient-to-b from-brand-500/[0.08] to-ink-850 shadow-glow'
                    : 'border-white/[0.06] bg-ink-850/60 hover:border-white/15'
                }`}
                style={{ animation: `fade-up 0.6s ${i * 80}ms both` }}
              >
                {plan.is_popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 chip border border-brand-500/40 bg-brand-500 text-ink-950 font-semibold">
                    <Star className="h-3 w-3" /> MOST POPULAR
                  </span>
                )}
                <div className="flex items-center gap-2">
                  {plan.slug === 'elite' ? (
                    <Crown className="h-5 w-5 text-gold-400" />
                  ) : plan.is_popular ? (
                    <Star className="h-5 w-5 text-brand-400" />
                  ) : null}
                  <h3 className="font-display text-2xl font-bold text-white">{plan.name}</h3>
                </div>
                <p className="mt-1 text-sm text-ink-400">{plan.tagline}</p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-extrabold text-white">
                    {formatCurrency(plan.price, plan.currency)}
                  </span>
                  <span className="text-sm text-ink-400">/ {planDurationLabel(plan.duration_days)}</span>
                </div>

                <ul className="mt-6 space-y-3 text-sm">
                  {plan.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-ink-200">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleJoin(plan)}
                  className={`mt-7 w-full ${plan.is_popular ? 'btn-primary' : 'btn-ghost'}`}
                >
                  Join Now <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-sm text-ink-500">
          All plans include a digital membership card, QR check-in and access to your personal dashboard.
        </p>
      </div>
    </section>
  );
}
