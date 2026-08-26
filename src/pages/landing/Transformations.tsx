import { Quote } from 'lucide-react';
import { transformations } from '@/data/site';

export function Transformations() {
  return (
    <section id="transformations" className="relative py-24 sm:py-28">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="section-eyebrow mb-4 justify-center">Real transformations</div>
          <h2 className="font-display text-4xl font-bold leading-tight text-white text-balance sm:text-5xl">
            Results that speak for themselves
          </h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {transformations.map((t, i) => (
            <figure
              key={t.name}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-ink-850/60"
              style={{ animation: `fade-up 0.6s ${i * 80}ms both` }}
            >
              <div className="relative h-72 overflow-hidden">
                <img
                  src={t.image}
                  alt={t.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <div className="text-xs uppercase tracking-wider text-brand-400">{t.result}</div>
                  <div className="font-display text-lg font-bold text-white">{t.name}</div>
                </div>
              </div>
              <figcaption className="flex gap-3 p-5">
                <Quote className="h-5 w-5 shrink-0 text-brand-400/60" />
                <p className="text-sm italic leading-relaxed text-ink-300">{t.quote}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
