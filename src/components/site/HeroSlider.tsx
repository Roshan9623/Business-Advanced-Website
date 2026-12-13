'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Img from './Img';

interface Slide { title: string; subtitle?: string; image?: string; ctaLabel?: string; ctaUrl?: string }

export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (slides.length < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length, paused]);

  return (
    <section className="relative overflow-hidden" aria-roledescription="carousel" aria-label="Highlights"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative h-[480px] sm:h-[560px]">
        {slides.map((s, n) => (
          <div key={n} aria-hidden={n !== i} className={`absolute inset-0 transition-opacity duration-700 ${n === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
            <Img src={s.image} alt="" className={`absolute inset-0 ${n === i ? 'animate-kenburns' : ''}`} priority={n === 0} sizes="100vw" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/50 to-transparent" />
            <div className="container-x relative flex h-full items-center">
              <div key={n === i ? `a${i}` : `b${n}`} className={`max-w-2xl text-white ${n === i ? 'animate-slideUp' : ''}`}>
                <h1 className="font-display text-4xl font-extrabold !text-white sm:text-6xl">{s.title}</h1>
                {s.subtitle && <p className="mt-5 text-lg text-slate-200">{s.subtitle}</p>}
                <div className="mt-8 flex flex-wrap gap-3">
                  {s.ctaLabel && s.ctaUrl && <Link href={s.ctaUrl} className="btn-primary" data-track={`hero-cta-${n + 1}`} tabIndex={n === i ? 0 : -1}>{s.ctaLabel}</Link>}
                  <Link href="/appointment" className="btn bg-white/15 text-white backdrop-blur hover:bg-white/25" data-track="hero-book" tabIndex={n === i ? 0 : -1}>Book a consultation</Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
          {slides.map((_, n) => (
            <button key={n} type="button" aria-label={`Show slide ${n + 1}`} aria-current={n === i} onClick={() => setI(n)}
              className={`h-2.5 rounded-full transition-all ${n === i ? 'w-8 bg-white' : 'w-2.5 bg-white/50'}`} />
          ))}
        </div>
      )}
    </section>
  );
}
