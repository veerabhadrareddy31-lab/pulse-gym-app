import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IdCard, RotateCw, Receipt, UserCog, Calendar, Clock, Activity,
} from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Loader, EmptyState, StatusBadge } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { fetchMyMembership, fetchMyPayments } from '@/services/api';
import {
  formatDate, daysRemaining, isMembershipActive, membershipProgress, formatCurrency, planDurationLabel,
} from '@/lib/format';
import type { Membership, Payment } from '@/types';

export default function DashboardPage() {
  const { profile } = useAuth();
  const [membership, setMembership] = useState<Membership | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchMyMembership(), fetchMyPayments()])
      .then(([m, p]) => { setMembership(m); setPayments(p); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const active = membership ? isMembershipActive(membership.expiry_date) : false;
  const remaining = membership ? daysRemaining(membership.expiry_date) : 0;
  const progress = membership ? membershipProgress(membership.start_date, membership.expiry_date) : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            Welcome back{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}
          </h1>
          <p className="mt-1 text-ink-400">Here's your membership at a glance.</p>
        </div>

        {loading ? (
          <Loader label="Loading your dashboard…" />
        ) : !membership ? (
          <EmptyState
            title="No membership yet"
            description="Choose a plan to activate your membership and unlock your digital card, QR check-in and more."
            icon={<IdCard className="h-6 w-6" />}
            action={<Link to="/checkout" className="btn-primary">Choose a plan</Link>}
          />
        ) : (
          <>
            {/* Membership overview */}
            <div className="card-premium p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-ink-400">Membership status</p>
                  <div className="mt-2 flex items-center gap-3">
                    <StatusBadge active={active} />
                    <span className="text-sm text-ink-400">
                      {active ? `${remaining} days remaining` : 'Expired'}
                    </span>
                  </div>
                </div>
                {!active && (
                  <Link to="/dashboard/renew" className="btn-primary text-sm">
                    <RotateCw className="h-4 w-4" /> Renew now
                  </Link>
                )}
              </div>

              {/* Progress */}
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between text-xs text-ink-400">
                  <span>{formatDate(membership.start_date)}</span>
                  <span>{formatDate(membership.expiry_date)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full transition-all ${active ? 'bg-gradient-to-r from-brand-400 to-brand-600' : 'bg-danger-500'}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <InfoTile icon={Activity} label="Plan" value={membership.plan?.name ?? '—'} />
                <InfoTile icon={IdCard} label="Member ID" value={<span className="font-mono text-brand-300">{membership.member_id}</span>} />
                <InfoTile icon={Calendar} label="Start date" value={formatDate(membership.start_date)} />
                <InfoTile icon={Clock} label="Expiry date" value={formatDate(membership.expiry_date)} />
              </div>
            </div>

            {/* Quick actions */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <QuickAction to="/dashboard/card" icon={IdCard} label="Digital Card" />
              <QuickAction to="/dashboard/renew" icon={RotateCw} label="Renew Membership" />
              <QuickAction to="/dashboard/payments" icon={Receipt} label="Payment History" />
              <QuickAction to="/dashboard/profile" icon={UserCog} label="Update Profile" />
            </div>

            {/* Recent payments */}
            <div className="card-premium p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Recent payments</h2>
              {payments.length === 0 ? (
                <p className="mt-4 text-sm text-ink-400">No payments yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-white/[0.06]">
                  {payments.slice(0, 5).map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-3 text-sm">
                      <div>
                        <div className="font-medium text-ink-100">{p.plan?.name ?? 'Plan'}</div>
                        <div className="text-xs text-ink-400">{formatDate(p.created_at)}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-ink-100">{formatCurrency(p.amount, p.currency)}</span>
                        <span className={`chip ${p.status === 'success' ? 'bg-brand-500/15 text-brand-300' : 'bg-danger-500/15 text-danger-400'}`}>
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function InfoTile({ icon: Icon, label, value }: { icon: typeof Activity; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-ink-900/40 p-4">
      <div className="flex items-center gap-2 text-xs text-ink-400">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="mt-1.5 font-semibold text-ink-100">{value}</div>
    </div>
  );
}

function QuickAction({ to, icon: Icon, label }: { to: string; icon: typeof Activity; label: string }) {
  return (
    <Link
      to={to}
      className="group card-premium flex items-center gap-3 p-4 transition-all hover:-translate-y-1 hover:border-brand-500/30"
    >
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-400 transition-colors group-hover:bg-brand-500/20">
        <Icon className="h-5 w-5" />
      </div>
      <span className="text-sm font-medium text-ink-100">{label}</span>
    </Link>
  );
}
