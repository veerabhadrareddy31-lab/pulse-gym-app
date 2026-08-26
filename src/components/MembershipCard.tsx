import { forwardRef } from 'react';
import { QrCode } from '@/components/QrCode';
import { Logo } from '@/components/Logo';
import { formatCurrency, formatDate, planDurationLabel } from '@/lib/format';
import type { ActivationResult, Plan } from '@/types';
import { Download } from 'lucide-react';
import { nodeToPng, downloadDataUrl } from '@/lib/download';

interface Props {
  result: ActivationResult;
  plan: Plan | undefined;
  memberName: string;
  expiry: string;
  start: string;
}

export const MembershipCard = forwardRef<HTMLDivElement, Props>(
  ({ result, plan, memberName, expiry, start }, ref) => {
    const handleDownload = async () => {
      const node = (ref as React.MutableRefObject<HTMLDivElement | null>)?.current;
      if (!node) return;
      try {
        const url = await nodeToPng(node, 2.5);
        downloadDataUrl(url, `pulse-card-${result.member_id}.png`);
      } catch {
        // ignore — image trick can fail in some browsers
      }
    };

    const verifyUrl = `${window.location.origin}/verify-membership?t=${result.verification_token}`;

    return (
      <div className="space-y-3">
        <div
          ref={ref}
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-ink-800 via-ink-850 to-ink-900 p-6 shadow-card"
          style={{ aspectRatio: '1.586 / 1' }}
        >
          {/* glow accents */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-gold-400/10 blur-3xl" />
          <div className="absolute inset-0 bg-grid opacity-20" />

          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between">
              <Logo />
              <span className="chip border border-brand-500/30 bg-brand-500/15 text-brand-300">ACTIVE</span>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-ink-400">Member</p>
                <p className="truncate font-display text-xl font-bold text-white">{memberName || 'Member'}</p>
                <p className="mt-2 text-xs text-ink-400">Member ID</p>
                <p className="font-mono text-sm font-semibold text-brand-300">{result.member_id}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-ink-400">
                  <span>Plan: <span className="text-ink-200">{plan?.name ?? '—'}</span></span>
                  <span>Valid: <span className="text-ink-200">{formatDate(start)} – {formatDate(expiry)}</span></span>
                </div>
              </div>
              <QrCode value={verifyUrl} size={84} />
            </div>
          </div>
        </div>

        <button onClick={handleDownload} className="btn-ghost w-full py-2.5 text-sm">
          <Download className="h-4 w-4" /> Download card
        </button>
      </div>
    );
  }
);

MembershipCard.displayName = 'MembershipCard';

export function planFromList(plans: Plan[], id: string): Plan | undefined {
  return plans.find((p) => p.id === id);
}

export { planDurationLabel, formatCurrency };
