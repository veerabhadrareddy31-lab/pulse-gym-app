import { useEffect, useState } from 'react';
import { Users, UserCheck, UserX, TrendingUp, IndianRupee, Activity } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Loader } from '@/components/ui';
import { adminFetchAllMemberships, adminFetchAllPayments, adminFetchAllProfiles } from '@/services/api';
import { formatCurrency, formatDate, isMembershipActive } from '@/lib/format';
import type { Membership, Payment } from '@/types';

export default function AdminDashboardPage() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [profiles, setProfiles] = useState<{ id: string; full_name: string; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminFetchAllMemberships(), adminFetchAllPayments(), adminFetchAllProfiles()])
      .then(([m, p, pr]) => { setMemberships(m); setPayments(p); setProfiles(pr); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <DashboardLayout admin><Loader label="Loading admin dashboard…" /></DashboardLayout>;
  }

  const activeCount = memberships.filter((m) => isMembershipActive(m.expiry_date)).length;
  const expiredCount = memberships.length - activeCount;
  const totalRevenue = payments.filter((p) => p.status === 'success').reduce((s, p) => s + p.amount, 0);
  const now = new Date();
  const newThisMonth = profiles.filter((p) => new Date(p.created_at).getMonth() === now.getMonth() && new Date(p.created_at).getFullYear() === now.getFullYear()).length;

  // monthly revenue (last 6 months)
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return { key: d.toLocaleString('en', { month: 'short' }), year: d.getFullYear(), month: d.getMonth() };
  }).reverse();
  const revenueData = months.map((m) => ({
    name: m.key,
    revenue: payments
      .filter((p) => p.status === 'success' && new Date(p.created_at).getMonth() === m.month && new Date(p.created_at).getFullYear() === m.year)
      .reduce((s, p) => s + p.amount, 0) / 100,
  }));

  // plan distribution
  const planCounts: Record<string, number> = {};
  memberships.forEach((m) => {
    const name = m.plan?.name ?? 'Unknown';
    planCounts[name] = (planCounts[name] ?? 0) + 1;
  });
  const planData = Object.entries(planCounts).map(([name, value]) => ({ name, value }));
  const pieColors = ['#06d177', '#f7c24b', '#56677c', '#ef4444'];

  const activeVsExpired = [
    { name: 'Active', value: activeCount },
    { name: 'Expired', value: expiredCount },
  ];

  return (
    <DashboardLayout admin>
      <h1 className="font-display text-3xl font-bold text-white">Admin Overview</h1>
      <p className="mt-1 text-ink-400">Gym performance at a glance.</p>

      {/* Stat cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total members" value={profiles.length.toString()} />
        <StatCard icon={UserCheck} label="Active" value={activeCount.toString()} accent="brand" />
        <StatCard icon={UserX} label="Expired" value={expiredCount.toString()} accent="danger" />
        <StatCard icon={TrendingUp} label="New this month" value={newThisMonth.toString()} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={IndianRupee} label="Total revenue" value={formatCurrency(totalRevenue)} accent="gold" />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card-premium p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Monthly revenue</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06d177" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#06d177" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="name" stroke="#56677c" fontSize={12} />
                <YAxis stroke="#56677c" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0b1118', border: '1px solid #ffffff14', borderRadius: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#06d177" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-premium p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Active vs Expired</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={activeVsExpired} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={4}>
                  <Cell fill="#06d177" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip contentStyle={{ background: '#0b1118', border: '1px solid #ffffff14', borderRadius: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex justify-center gap-4 text-sm">
            <span className="flex items-center gap-2 text-ink-300"><span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Active</span>
            <span className="flex items-center gap-2 text-ink-300"><span className="h-2.5 w-2.5 rounded-full bg-danger-500" /> Expired</span>
          </div>
        </div>

        <div className="card-premium p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Popular plans</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={planData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="name" stroke="#56677c" fontSize={12} />
                <YAxis stroke="#56677c" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0b1118', border: '1px solid #ffffff14', borderRadius: 12 }} />
                <Bar dataKey="value" fill="#06d177" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent payments */}
      <div className="mt-6 card-premium p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-ink-400">
          <Activity className="h-4 w-4" /> Recent payments
        </h2>
        <div className="mt-4 divide-y divide-white/[0.06]">
          {payments.slice(0, 6).map((p) => (
            <div key={p.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <span className="font-medium text-ink-100">{p.plan?.name ?? 'Plan'}</span>
                <span className="ml-2 text-xs text-ink-400">{formatDate(p.created_at)}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-ink-100">{formatCurrency(p.amount, p.currency)}</span>
                <span className={`chip ${p.status === 'success' ? 'bg-brand-500/15 text-brand-300' : 'bg-danger-500/15 text-danger-400'}`}>{p.status}</span>
              </div>
            </div>
          ))}
          {payments.length === 0 && <p className="py-4 text-sm text-ink-400">No payments yet.</p>}
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ icon: Icon, label, value, accent }: { icon: typeof Users; label: string; value: string; accent?: 'brand' | 'danger' | 'gold' }) {
  const color = accent === 'brand' ? 'text-brand-400' : accent === 'danger' ? 'text-danger-400' : accent === 'gold' ? 'text-gold-400' : 'text-ink-300';
  return (
    <div className="card-premium p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-ink-400">{label}</p>
        <Icon className={`h-4 w-4 ${color}`} />
      </div>
      <p className="mt-2 font-display text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
