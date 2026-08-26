import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Check, X, Loader2, Power } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Loader } from '@/components/ui';
import { useToast } from '@/context/ToastContext';
import { fetchAllPlans, adminUpsertPlan, adminTogglePlanActive } from '@/services/api';
import { formatCurrency, planDurationLabel } from '@/lib/format';
import type { Plan } from '@/types';

export default function AdminPlansPage() {
  const { toast } = useToast();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [creating, setCreating] = useState(false);

  const load = () => {
    fetchAllPlans()
      .then(setPlans)
      .catch(() => toast('Could not load plans', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const toggleActive = async (p: Plan) => {
    try {
      await adminTogglePlanActive(p.id, !p.active);
      toast(`Plan ${p.active ? 'disabled' : 'enabled'}`, 'success');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed', 'error');
    }
  };

  return (
    <DashboardLayout admin>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Membership Plans</h1>
          <p className="mt-1 text-ink-400">Create, edit and manage plans.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary text-sm">
          <Plus className="h-4 w-4" /> New plan
        </button>
      </div>

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading plans…" />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((p) => (
              <div key={p.id} className={`card-premium p-5 ${!p.active ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{p.name}</h3>
                    <p className="text-xs text-ink-400">{p.tagline}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing(p)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-ink-300 hover:text-brand-400">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => toggleActive(p)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-ink-300 hover:text-brand-400">
                      <Power className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="mt-4 font-display text-2xl font-bold text-white">
                  {formatCurrency(p.price, p.currency)}
                  <span className="text-sm font-normal text-ink-400"> / {planDurationLabel(p.duration_days)}</span>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-ink-300">
                  {p.benefits.slice(0, 4).map((b) => <li key={b} className="flex items-start gap-1.5"><Check className="mt-0.5 h-3 w-3 text-brand-400" /> {b}</li>)}
                </ul>
                {p.is_popular && <span className="mt-3 inline-block chip border border-brand-500/30 bg-brand-500/15 text-brand-300">Most popular</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {(editing || creating) && (
        <PlanModal
          plan={editing}
          onClose={() => { setEditing(null); setCreating(false); }}
          onSaved={() => { setEditing(null); setCreating(false); load(); }}
        />
      )}
    </DashboardLayout>
  );
}

function PlanModal({ plan, onClose, onSaved }: { plan: Plan | null; onClose: () => void; onSaved: () => void }) {
  const { toast } = useToast();
  const [name, setName] = useState(plan?.name ?? '');
  const [slug, setSlug] = useState(plan?.slug ?? '');
  const [price, setPrice] = useState(plan ? Math.round(plan.price / 100) : 0);
  const [duration, setDuration] = useState(plan?.duration_days ?? 30);
  const [tagline, setTagline] = useState(plan?.tagline ?? '');
  const [benefits, setBenefits] = useState(plan?.benefits.join('\n') ?? '');
  const [popular, setPopular] = useState(plan?.is_popular ?? false);
  const [active, setActive] = useState(plan?.active ?? true);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminUpsertPlan({
        id: plan?.id,
        name,
        slug: slug || name.toLowerCase(),
        price: Math.round(price * 100),
        duration_days: duration,
        tagline,
        benefits: benefits.split('\n').map((b) => b.trim()).filter(Boolean),
        is_popular: popular,
        active,
      });
      toast('Plan saved', 'success');
      onSaved();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink-950/80 p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="card-premium w-full max-w-lg space-y-4 p-6 animate-pop-in">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-white">{plan ? 'Edit plan' : 'New plan'}</h2>
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-ink-300"><X className="h-4 w-4" /></button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label-field">Name</label><input value={name} onChange={(e) => setName(e.target.value)} className="input-field" required /></div>
          <div><label className="label-field">Slug</label><input value={slug} onChange={(e) => setSlug(e.target.value)} className="input-field" placeholder="auto from name" /></div>
          <div><label className="label-field">Price (₹)</label><input type="number" value={price} onChange={(e) => setPrice(+e.target.value)} className="input-field" required /></div>
          <div><label className="label-field">Duration (days)</label><input type="number" value={duration} onChange={(e) => setDuration(+e.target.value)} className="input-field" required /></div>
        </div>
        <div><label className="label-field">Tagline</label><input value={tagline} onChange={(e) => setTagline(e.target.value)} className="input-field" /></div>
        <div><label className="label-field">Benefits (one per line)</label><textarea rows={4} value={benefits} onChange={(e) => setBenefits(e.target.value)} className="input-field resize-none" /></div>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm text-ink-200"><input type="checkbox" checked={popular} onChange={(e) => setPopular(e.target.checked)} /> Most popular</label>
          <label className="flex items-center gap-2 text-sm text-ink-200"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active</label>
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Save plan
        </button>
      </form>
    </div>
  );
}
