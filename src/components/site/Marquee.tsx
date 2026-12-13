/** Infinite, CSS-only scrolling strip (pauses on hover). */
export default function Marquee({ items, label }: { items: string[]; label?: string }) {
  if (!items.length) return null;
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden py-8" aria-label={label}>
      {label && <p className="mb-5 text-center text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>}
      <div className="group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <ul className="flex min-w-full shrink-0 animate-marquee items-center gap-12 pr-12 group-hover:[animation-play-state:paused]">
          {row.map((t, i) => <li key={i} aria-hidden={i >= items.length} className="whitespace-nowrap font-display text-xl font-bold text-slate-400 dark:text-slate-600">{t}</li>)}
        </ul>
      </div>
    </div>
  );
}
