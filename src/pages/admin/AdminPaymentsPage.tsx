import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Loader, EmptyState } from '@/components/ui';
import { adminFetchAllPayments, adminFetchAllProfiles } from '@/services/api';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { Receipt as ReceiptIcon } from 'lucide-react';
import type { Payment } from '@/types';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [profiles, setProfiles] = useState<{ id: string; full_name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminFetchAllPayments(), adminFetchAllProfiles()])
      .then(([p, pr]) => { setPayments(p); setProfiles(pr); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const nameFor = (uid: string) => profiles.find((p) => p.id === uid)?.full_name ?? '—';

  return (
    <DashboardLayout admin>
      <h1 className="font-display text-3xl font-bold text-white">Payments</h1>
      <p className="mt-1 text-ink-400">All payment transactions.</p>

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading payments…" />
        ) : payments.length === 0 ? (
          <EmptyState title="No payments yet" description="Transactions will appear here." icon={<ReceiptIcon className="h-6 w-6" />} />
        ) : (
          <div className="card-premium overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left text-xs uppercase tracking-wider text-ink-400">
                  <th className="px-5 py-3">Payment ID</th>
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Plan</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {payments.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-mono text-xs text-ink-300">{p.gateway_payment_id ?? p.id.slice(0, 8)}</td>
                    <td className="px-5 py-3.5 text-ink-100">{nameFor(p.user_id)}</td>
                    <td className="px-5 py-3.5 text-ink-200">{p.plan?.name ?? '—'}</td>
                    <td className="px-5 py-3.5 font-semibold text-ink-100">{formatCurrency(p.amount, p.currency)}</td>
                    <td className="px-5 py-3.5 text-ink-300">{formatDateTime(p.created_at)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`chip ${p.status === 'success' ? 'bg-brand-500/15 text-brand-300' : 'bg-danger-500/15 text-danger-400'}`}>{p.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
