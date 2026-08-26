import { Target, Users, TrendingUp, Compass } from 'lucide-react';

const pillars = [
  { icon: Target, title: 'Philosophy', body: 'Training is a practice, not a punishment. We build sustainable systems that compound into transformation.' },
  { icon: Compass, title: 'Expert guidance', body: 'Certified coaches who read your form, track your data, and adjust your program as your body adapts.' },
  { icon: Users, title: 'Community', body: 'A room full of people chasing better. Energy is contagious — and here, it’s engineered.' },
  { icon: TrendingUp, title: 'Results-first', body: 'Every program is measured against your goals. No guesswork, no vanity workouts — just progress.' },
];

const aboutImg = 'https://images.pexels.com/photos/6739958/pexels-photo-6739958.jpeg?auto=compress&cs=tinysrgb&h=800&w=1200';
const aboutImg2 = 'https://images.pexels.com/photos/31986480/pexels-photo-31986480.jpeg?auto=compress&cs=tinysrgb&h=600&w=600';

export function About() {
  return (
    <section id="about" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="animate-fade-up">
            <div className="section-eyebrow mb-4">About PULSE</div>
            <h2 className="font-display text-4xl font-bold leading-tight text-white text-balance sm:text-5xl">
              A training environment, not just a gym.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-300">
              PULSE was built on a simple belief: people don’t need another place with dumbbells —
              they need a space engineered to make them better. Every square foot is designed
              with intent, every program backed by coaching that actually pays attention.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {pillars.map((p) => (
                <div key={p.title} className="card-premium p-5 transition-transform duration-300 hover:-translate-y-1">
                  <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-400">
                    <p.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-ink-100">{p.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-400">{p.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative animate-fade-up">
            <div className="relative overflow-hidden rounded-3xl border border-white/10">
              <img src={aboutImg} alt="PULSE gym floor" className="h-[420px] w-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 to-transparent" />
            </div>
            <div className="absolute -bottom-8 -left-6 hidden w-44 overflow-hidden rounded-2xl border border-white/10 shadow-card sm:block">
              <img src={aboutImg2} alt="Lifter" className="h-32 w-full object-cover" loading="lazy" />
            </div>
            <div className="absolute -right-4 -top-4 glass rounded-2xl px-5 py-3 shadow-card">
              <div className="font-display text-2xl font-bold text-brand-400">98%</div>
              <div className="text-xs text-ink-400">member retention</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
