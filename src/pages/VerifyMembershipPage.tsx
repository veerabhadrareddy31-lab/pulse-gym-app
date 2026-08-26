import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ShieldCheck, Search, CheckCircle2, XCircle, Loader2, QrCode, IdCard } from 'lucide-react';
import { verifyMembershipByToken, verifyMembershipByMemberId } from '@/services/api';
import { formatDate } from '@/lib/format';
import type { VerificationResult } from '@/types';

type Mode = 'memberId' | 'token';

export default function VerifyMembershipPage() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>('memberId');
  const [value, setValue] = useState('');
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'found' | 'notfound'>('idle');

  const runVerify = async (m: Mode, v: string) => {
    const trimmed = v.trim();
    if (!trimmed) { setStatus('idle'); return; }
    setStatus('loading');
    try {
      const r = m === 'token'
        ? await verifyMembershipByToken(trimmed)
        : await verifyMembershipByMemberId(trimmed);
      if (r) { setResult(r); setStatus('found'); }
      else { setResult(null); setStatus('notfound'); }
    } catch {
      setResult(null);
      setStatus('notfound');
    }
  };

  useEffect(() => {
    const t = params.get('t');
    if (t) {
      setMode('token');
      setValue(t);
      runVerify('token', t);
    }
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const switchMode = (m: Mode) => {
    setMode(m);
    setValue('');
    setResult(null);
    setStatus('idle');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/15 text-brand-400">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-white">Membership Verification</h1>
        <p className="mt-2 text-ink-400">Staff portal — verify a member by Member ID or QR token.</p>
      </div>

      {/* Mode toggle */}
      <div className="mt-8 flex justify-center gap-1 rounded-xl border border-white/10 p-1">
        <button
          onClick={() => switchMode('memberId')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            mode === 'memberId' ? 'bg-brand-500/15 text-brand-300' : 'text-ink-400 hover:text-ink-100'
          }`}
        >
          <IdCard className="h-4 w-4" /> Member ID
        </button>
        <button
          onClick={() => switchMode('token')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            mode === 'token' ? 'bg-brand-500/15 text-brand-300' : 'text-ink-400 hover:text-ink-100'
          }`}
        >
          <QrCode className="h-4 w-4" /> QR Token
        </button>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); runVerify(mode, value); }}
        className="mt-5 card-premium p-5"
      >
        <label className="label-field" htmlFor="verify-input">
          {mode === 'token' ? 'Verification token' : 'Member ID'}
        </label>
        <div className="flex gap-2">
          <input
            id="verify-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="input-field font-mono text-sm"
            placeholder={mode === 'token' ? 'Enter token or scan QR…' : 'e.g. GYM-2026-56E21'}
          />
          <button type="submit" className="btn-primary shrink-0">
            <Search className="h-4 w-4" /> Verify
          </button>
        </div>
      </form>

      <div className="mt-6">
        {status === 'loading' && (
          <div className="card-premium flex items-center justify-center gap-3 p-8 text-ink-300">
            <Loader2 className="h-5 w-5 animate-spin text-brand-400" /> Verifying…
          </div>
        )}

        {status === 'found' && result && (
          <div className={`card-premium p-6 ${result.is_active ? 'border-brand-500/30' : 'border-danger-500/30'}`}>
            <div className="flex items-center gap-3">
              {result.is_active ? (
                <CheckCircle2 className="h-8 w-8 text-brand-400" />
              ) : (
                <XCircle className="h-8 w-8 text-danger-400" />
              )}
              <div>
                <p className={`font-display text-xl font-bold ${result.is_active ? 'text-brand-300' : 'text-danger-400'}`}>
                  {result.is_active ? 'VERIFIED' : 'EXPIRED'}
                </p>
                <p className="text-sm text-ink-400">
                  {result.is_active ? 'Active membership' : 'Membership no longer valid'} · {result.member_name || 'Member'}
                </p>
              </div>
            </div>
            <dl className="mt-5 divide-y divide-white/[0.06]">
              <Row label="Member name" value={result.member_name || '—'} />
              <Row label="Member ID" value={<span className="font-mono text-brand-300">{result.member_id}</span>} />
              <Row label="Plan" value={result.plan_name || '—'} />
              <Row label="Status" value={
                <span className={`chip ${result.is_active ? 'border border-brand-500/30 bg-brand-500/15 text-brand-300' : 'border border-danger-500/30 bg-danger-500/15 text-danger-400'}`}>
                  {result.is_active ? 'ACTIVE' : 'EXPIRED'}
                </span>
              } />
              <Row label="Valid from" value={formatDate(result.start_date)} />
              <Row label="Valid until" value={formatDate(result.expiry_date)} />
            </dl>
          </div>
        )}

        {status === 'notfound' && (
          <div className="card-premium border-danger-500/30 p-6 text-center">
            <XCircle className="mx-auto h-8 w-8 text-danger-400" />
            <p className="mt-3 font-semibold text-danger-400">INVALID MEMBERSHIP</p>
            <p className="mt-1 text-sm text-ink-400">
              No membership found for this {mode === 'token' ? 'token' : 'Member ID'}.
            </p>
          </div>
        )}

        {status === 'idle' && (
          <div className="card-premium p-8 text-center text-sm text-ink-400">
            Enter a {mode === 'token' ? 'verification token' : 'Member ID'} above to check a member's status.
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-ink-500">
        <Link to="/" className="text-brand-400 hover:text-brand-300">Back to home</Link>
      </p>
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
