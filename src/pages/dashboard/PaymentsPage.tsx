import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Receipt as ReceiptIcon } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Loader, EmptyState } from '@/components/ui';
import { fetchMyPayments, fetchReceipts } from '@/services/api';
import { formatCurrency, formatDate } from '@/lib/format';
import { downloadSvg } from '@/lib/download';
import type { Payment, Receipt } from '@/types';

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchMyPayments(), fetchReceipts()])
      .then(([p, r]) => { setPayments(p); setReceipts(r); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const receiptFor = (paymentId: string) => receipts.find((r) => r.payment_id === paymentId);

  const downloadReceipt = (r: Receipt) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="560" font-family="Inter, sans-serif">
      <rect width="640" height="560" fill="#0b1118"/>
      <rect x="0" y="0" width="640" height="8" fill="#06d177"/>
      <text x="40" y="60" font-size="26" font-weight="800" fill="#fff">PULSE</text>
      <text x="600" y="60" font-size="13" fill="#06d177" text-anchor="end">${r.invoice_number}</text>
      <line x1="40" y1="90" x2="600" y2="90" stroke="#ffffff14"/>
      ${[['Member', r.member_name], ['Member ID', r.member_id], ['Plan', r.plan_name], ['Amount', formatCurrency(r.amount, r.currency)], ['Date', formatDate(r.payment_date)], ['Valid until', formatDate(r.membership_expiry)]].map(([k, v], i) => `<text x="40" y="${130 + i * 36}" font-size="13" fill="#8a9bad">${k}</text><text x="600" y="${130 + i * 36}" font-size="14" font-weight="600" fill="#e6ecf3" text-anchor="end">${v}</text>`).join('')}
      <text x="40" y="500" font-size="11" fill="#56677c">Computer-generated receipt · pulse.fit</text>
    </svg>`;
    downloadSvg(svg, `pulse-receipt-${r.invoice_number}.svg`);
  };

  return (
    <DashboardLayout>
      <h1 className="font-display text-3xl font-bold text-white">Payment History</h1>
      <p className="mt-1 text-ink-400">All your membership payments and receipts.</p>

      <div className="mt-8">
        {loading ? (
          <Loader label="Loading payments…" />
        ) : payments.length === 0 ? (
          <EmptyState
            title="No payments yet"
            description="Your payment history will appear here once you join."
            icon={<ReceiptIcon className="h-6 w-6" />}
            action={<Link to="/checkout" className="btn-primary">Choose a plan</Link>}
          />
        ) : (
          <div className="card-premium overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left text-xs uppercase tracking-wider text-ink-400">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Plan</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {payments.map((p) => {
                  const r = receiptFor(p.id);
                  return (
                    <tr key={p.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 text-ink-300">{formatDate(p.created_at)}</td>
                      <td className="px-5 py-3.5 font-medium text-ink-100">{p.plan?.name ?? '—'}</td>
                      <td className="px-5 py-3.5 text-ink-100">{formatCurrency(p.amount, p.currency)}</td>
                      <td className="px-5 py-3.5">
                        <span className={`chip ${p.status === 'success' ? 'bg-brand-500/15 text-brand-300' : 'bg-danger-500/15 text-danger-400'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {r ? (
                          <button onClick={() => downloadReceipt(r)} className="inline-flex items-center gap-1.5 text-brand-400 hover:text-brand-300">
                            <Download className="h-3.5 w-3.5" /> Download
                          </button>
                        ) : (
                          <span className="text-ink-500">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
