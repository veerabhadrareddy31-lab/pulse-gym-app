import { facilities } from '@/data/site';

export function Facilities() {
  return (
    <section id="facilities" className="relative py-24 sm:py-28">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="section-eyebrow mb-4 justify-center">World-class facilities</div>
          <h2 className="font-display text-4xl font-bold leading-tight text-white text-balance sm:text-5xl">
            Everything you need to become unstoppable
          </h2>
          <p className="mt-4 text-lg text-ink-400">
            Six purpose-built zones, one seamless experience. Built for every kind of athlete.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((f, i) => (
            <article
              key={f.title}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-ink-850/60 transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-500/30 hover:shadow-card"
              style={{ animation: `fade-up 0.6s ${i * 60}ms both` }}
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={f.image}
                  alt={f.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-850 via-ink-850/30 to-transparent" />
                <div className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-xl bg-ink-950/70 backdrop-blur text-brand-400 ring-1 ring-white/10">
                  <f.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-semibold text-ink-100">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-400">{f.description}</p>
              </div>
              <div className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-brand-400 to-brand-600 transition-transform duration-500 group-hover:scale-x-100" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
