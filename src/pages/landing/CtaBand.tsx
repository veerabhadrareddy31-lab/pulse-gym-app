import { Link } from 'react-router-dom';
import { ArrowRight, Dumbbell } from 'lucide-react';

export function CtaBand() {
  return (
    <section className="relative py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-500/[0.1] via-ink-850 to-ink-850 p-10 text-center sm:p-16">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-gold-400/10 blur-3xl" />
          <div className="relative">
            <div className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/15 text-brand-400">
              <Dumbbell className="h-6 w-6" />
            </div>
            <h2 className="font-display text-3xl font-bold leading-tight text-white text-balance sm:text-4xl">
              Your strongest self starts today.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-ink-300">
              Join PULSE and get instant access to premium facilities, expert coaching and a
              digital membership experience that travels with you.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/signup" className="btn-primary text-base">
                Join Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/#memberships" className="btn-ghost text-base">Compare plans</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
