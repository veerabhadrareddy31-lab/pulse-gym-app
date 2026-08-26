import { useEffect, useMemo, useState } from 'react';
import { Search, IdCard } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Loader, EmptyState, StatusBadge } from '@/components/ui';
import { adminFetchAllMemberships, adminFetchAllProfiles } from '@/services/api';
import { formatDate, isMembershipActive } from '@/lib/format';
import type { Membership } from '@/types';

export default function AdminMembersPage() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [profiles, setProfiles] = useState<{ id: string; full_name: string; phone: string; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'expired'>('all');

  useEffect(() => {
    Promise.all([adminFetchAllMemberships(), adminFetchAllProfiles()])
      .then(([m, p]) => { setMemberships(m); setProfiles(p); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const profileFor = (uid: string) => profiles.find((p) => p.id === uid);

  const filtered = useMemo(() => {
    return memberships
      .map((m) => ({ m, p: profileFor(m.user_id), active: isMembershipActive(m.expiry_date) }))
      .filter((row) => {
        if (filter === 'active' && !row.active) return false;
        if (filter === 'expired' && row.active) return false;
        if (query) {
          const q = query.toLowerCase();
          const name = (row.p?.full_name ?? '').toLowerCase();
          const mid = row.m.member_id.toLowerCase();
          return name.includes(q) || mid.includes(q);
        }
        return true;
      });
  }, [memberships, profiles, query, filter]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <DashboardLayout admin>
      <h1 className="font-display text-3xl font-bold text-white">Member Management</h1>
      <p className="mt-1 text-ink-400">Search, filter and view all members.</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="input-field pl-10" placeholder="Search by name or member ID…" />
        </div>
        <div className="flex gap-1 rounded-xl border border-white/10 p-1">
          {(['all', 'active', 'expired'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-4 py-2 text-sm capitalize transition-colors ${filter === f ? 'bg-brand-500/15 text-brand-300' : 'text-ink-400 hover:text-ink-100'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading members…" />
        ) : filtered.length === 0 ? (
          <EmptyState title="No members found" description="Try a different search or filter." icon={<IdCard className="h-6 w-6" />} />
        ) : (
          <div className="card-premium overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left text-xs uppercase tracking-wider text-ink-400">
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Member ID</th>
                  <th className="px-5 py-3">Plan</th>
                  <th className="px-5 py-3">Expires</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map(({ m, p, active }) => (
                  <tr key={m.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-ink-100">{p?.full_name ?? 'Unknown'}</div>
                      <div className="text-xs text-ink-400">{p?.phone ?? '—'}</div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-brand-300">{m.member_id}</td>
                    <td className="px-5 py-3.5 text-ink-200">{m.plan?.name ?? '—'}</td>
                    <td className="px-5 py-3.5 text-ink-300">{formatDate(m.expiry_date)}</td>
                    <td className="px-5 py-3.5"><StatusBadge active={active} /></td>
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
