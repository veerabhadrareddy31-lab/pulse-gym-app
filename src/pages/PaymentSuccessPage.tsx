import { useEffect, useRef, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, LayoutDashboard, Download, Sparkles, ArrowRight } from 'lucide-react';
import { fetchPlans, fetchReceiptByPayment } from '@/services/api';
import { formatCurrency, formatDate } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { MembershipCard } from '@/components/MembershipCard';
import { Loader } from '@/components/ui';
import type { ActivationResult, Receipt } from '@/types';
import { downloadSvg } from '@/lib/download';

export default function PaymentSuccessPage() {
  const loc = useLocation();
  const { profile, refreshProfile } = useAuth();
  const cardRef = useRef<HTMLDivElement>(null);

  const state = loc.state as { result?: ActivationResult; planName?: string } | null;
  const result = state?.result;

  const [plans, setPlans] = useState<import('@/types').Plan[]>([]);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    if (!result) return;
    refreshProfile();
    fetchPlans().then(setPlans).catch(() => {});
    if (result.payment_id) {
      fetchReceiptByPayment(result.payment_id).then(setReceipt).catch(() => {});
    }
  }, [result, refreshProfile]);

  // Confetti-ish dots
  const dots = Array.from({ length: 14 }, (_, i) => i);

  if (!result) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-32 pb-20 text-center">
        <h1 className="font-display text-2xl font-bold text-white">No recent activation found</h1>
        <p className="mt-2 text-ink-400">Your membership may already be active.</p>
        <Link to="/dashboard" className="btn-primary mt-6">Go to dashboard</Link>
      </div>
    );
  }

  const planName = state?.planName ?? receipt?.plan_name ?? 'Membership';

  const downloadReceipt = () => {
    if (!receipt) return;
    const svg = receiptSvg(receipt, planName);
    downloadSvg(svg, `pulse-receipt-${receipt.invoice_number}.svg`);
  };

  return (
    <div className="relative mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      {/* celebration dots */}
      <div className="pointer-events-none absolute inset-x-0 top-20 h-40 overflow-hidden">
        {dots.map((i) => (
          <span
            key={i}
            className="absolute h-2 w-2 rounded-full"
            style={{
              left: `${(i * 7 + 4) % 100}%`,
              top: `${(i * 13) % 100}%`,
              background: i % 2 ? '#06d177' : '#f7c24b',
              animation: `floaty ${3 + (i % 4)}s ease-in-out ${i * 0.15}s infinite`,
              opacity: 0.6,
            }}
          />
        ))}
      </div>

      <div className="relative text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-500/15 text-brand-400 animate-pop-in">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <div className="mt-4 section-eyebrow justify-center">
          <Sparkles className="h-3.5 w-3.5" /> Membership activated
        </div>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-white text-balance">
          Welcome to PULSE{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}!
        </h1>
        <p className="mt-3 text-ink-300">Your membership is active. Here are your details.</p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {/* details */}
        <div className="card-premium p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Membership details</h2>
          <dl className="mt-4 divide-y divide-white/[0.06]">
            <Row label="Member name" value={profile?.full_name || '—'} />
            <Row label="Member ID" value={<span className="font-mono text-brand-300">{result.member_id}</span>} />
            <Row label="Plan" value={planName} />
            <Row label="Amount paid" value={formatCurrency(receipt?.amount ?? 0, receipt?.currency)} />
            <Row label="Payment reference" value={receipt?.gateway_payment_id ?? `pay_${result.payment_id.slice(0, 8)}`} />
            <Row label="Invoice number" value={receipt?.invoice_number ?? '—'} />
            <Row label="Start date" value={formatDate(result.start_date)} />
            <Row label="Expiry date" value={formatDate(result.expiry_date)} />
            <Row label="Status" value={<span className="chip border border-brand-500/30 bg-brand-500/15 text-brand-300">ACTIVE</span>} />
          </dl>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button onClick={downloadReceipt} disabled={!receipt} className="btn-ghost text-sm">
              <Download className="h-4 w-4" /> Download receipt
            </button>
            <Link to="/dashboard" className="btn-primary text-sm">
              <LayoutDashboard className="h-4 w-4" /> Go to dashboard
            </Link>
          </div>
        </div>

        {/* card */}
        <div className="card-premium p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Digital membership card</h2>
          <div className="mt-4 flex justify-center">
            {!plans.length ? <Loader /> : (
              <MembershipCard
                ref={cardRef}
                result={result}
                plan={plans.find((p) => p.name === planName)}
                memberName={profile?.full_name ?? ''}
                expiry={result.expiry_date}
                start={result.start_date}
              />
            )}
          </div>
          <Link to="/dashboard" className="mt-4 flex items-center justify-center gap-1 text-sm text-brand-400 hover:text-brand-300">
            View in dashboard <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2.5 text-sm">
      <dt className="text-ink-400">{label}</dt>
      <dd className="font-medium text-ink-100">{value}</dd>
    </div>
  );
}

function receiptSvg(r: Receipt, planName: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="760" font-family="Inter, sans-serif">
    <rect width="640" height="760" fill="#0b1118"/>
    <rect x="0" y="0" width="640" height="8" fill="#06d177"/>
    <text x="40" y="60" font-size="26" font-weight="800" fill="#fff">PULSE</text>
    <text x="40" y="86" font-size="13" fill="#8a9bad">Premium Fitness Membership</text>
    <text x="600" y="60" font-size="14" fill="#8a9bad" text-anchor="end">INVOICE</text>
    <text x="600" y="82" font-size="13" font-weight="600" fill="#06d177" text-anchor="end">${r.invoice_number}</text>
    <line x1="40" y1="110" x2="600" y2="110" stroke="#ffffff14"/>
    ${[
      ['Member', r.member_name],
      ['Member ID', r.member_id],
      ['Plan', planName],
      ['Amount', formatCurrency(r.amount, r.currency)],
      ['Payment date', formatDate(r.payment_date)],
      ['Reference', r.gateway_payment_id ?? '—'],
      ['Valid from', formatDate(r.membership_start)],
      ['Valid until', formatDate(r.membership_expiry)],
    ].map(([k, v], i) => {
      const y = 150 + i * 38;
      return `<text x="40" y="${y}" font-size="13" fill="#8a9bad">${k}</text>
        <text x="600" y="${y}" font-size="14" font-weight="600" fill="#e6ecf3" text-anchor="end">${v}</text>`;
    }).join('')}
    <line x1="40" y1="470" x2="600" y2="470" stroke="#ffffff14"/>
    <text x="40" y="510" font-size="13" fill="#8a9bad">Status</text>
    <text x="600" y="510" font-size="14" font-weight="700" fill="#06d177" text-anchor="end">PAID · ACTIVE</text>
    <text x="40" y="700" font-size="11" fill="#56677c">This is a computer-generated receipt and is valid without signature.</text>
    <text x="600" y="700" font-size="11" fill="#56677c" text-anchor="end">pulse.fit</text>
  </svg>`;
}
