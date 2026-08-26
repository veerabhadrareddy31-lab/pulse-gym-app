import { useState, type FormEvent } from 'react';
import { Loader2, MapPin, Phone, Mail, Send } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setBusy(true);
    // Prepared for backend integration — no table yet, simulate success
    await new Promise((r) => setTimeout(r, 900));
    toast('Message sent! We\'ll get back to you soon.', 'success');
    setForm({ name: '', email: '', phone: '', message: '' });
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
      <div className="text-center">
        <div className="section-eyebrow justify-center">Get in touch</div>
        <h1 className="mt-3 font-display text-4xl font-bold text-white text-balance sm:text-5xl">We'd love to hear from you</h1>
        <p className="mt-3 text-ink-400">Questions about membership, training, or anything else — reach out.</p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <ContactCard icon={MapPin} title="Visit us" lines={['24 Atlas Avenue, Indiranagar', 'Bengaluru 560038']} />
          <ContactCard icon={Phone} title="Call us" lines={['+91 80 4567 8900', 'Mon–Sat, 6am–11pm']} />
          <ContactCard icon={Mail} title="Email us" lines={['hello@pulse.fit', 'Replies within 24h']} />
        </div>

        <form onSubmit={submit} className="card-premium space-y-5 p-6 lg:col-span-2">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label-field" htmlFor="c-name">Name</label>
              <input id="c-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Your name" />
            </div>
            <div>
              <label className="label-field" htmlFor="c-email">Email</label>
              <input id="c-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <label className="label-field" htmlFor="c-phone">Phone</label>
            <input id="c-phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder="+91 98765 43210" />
          </div>
          <div>
            <label className="label-field" htmlFor="c-msg">Message</label>
            <textarea id="c-msg" required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field resize-none" placeholder="How can we help?" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {busy ? 'Sending…' : 'Send message'}
          </button>
        </form>
      </div>

      <div className="mt-10 overflow-hidden rounded-2xl border border-white/[0.06]">
        <iframe
          title="PULSE location"
          src="https://www.google.com/maps?q=Indiranagar+Bengaluru&output=embed"
          className="h-72 w-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}

function ContactCard({ icon: Icon, title, lines }: { icon: typeof MapPin; title: string; lines: string[] }) {
  return (
    <div className="card-premium p-5">
      <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-400">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-semibold text-ink-100">{title}</h3>
      {lines.map((l) => <p key={l} className="mt-0.5 text-sm text-ink-400">{l}</p>)}
    </div>
  );
}
