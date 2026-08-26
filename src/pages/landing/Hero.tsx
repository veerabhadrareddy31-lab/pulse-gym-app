import { Link } from 'react-router-dom';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { stats } from '@/data/site';

const heroImg = 'https://images.pexels.com/photos/5327539/pexels-photo-5327539.jpeg?auto=compress&cs=tinysrgb&h=900&w=1400';

export function Hero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      {/* background */}
      <div className="absolute inset-0">
        <img
          src={heroImg}
          alt="Athlete training"
          className="h-full w-full object-cover object-center"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/70 via-ink-950/60 to-ink-950" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/30 to-transparent" />
        <div className="absolute inset-0 bg-radial-fade opacity-60" />
      </div>

      {/* floating accent */}
      <div className="pointer-events-none absolute right-[-10%] top-1/3 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl animate-floaty" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-4 pt-24 pb-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl animate-fade-up">
          <div className="section-eyebrow mb-5">
            <Sparkles className="h-3.5 w-3.5" /> Premium training, redefined
          </div>
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-white text-balance sm:text-6xl lg:text-7xl">
            BUILD MORE THAN
            <br />
            <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">A BODY.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">
            Train smarter. Live stronger. Become unstoppable. PULSE is a premium training
            environment built for people who refuse average.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to="/signup" className="btn-primary text-base">
              Join Now <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#memberships" className="btn-ghost text-base">
              <Play className="h-4 w-4" /> Explore Memberships
            </a>
          </div>

          <dl className="mt-14 grid max-w-lg grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="font-display text-2xl font-bold text-white sm:text-3xl">{s.value}</dt>
                <dd className="mt-0.5 text-xs uppercase tracking-wider text-ink-400">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* scroll cue */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-ink-500">
        <div className="flex h-9 w-5 items-start justify-center rounded-full border border-ink-600 p-1.5">
          <span className="h-1.5 w-1 animate-bounce rounded-full bg-ink-400" />
        </div>
      </div>
    </section>
  );
}
