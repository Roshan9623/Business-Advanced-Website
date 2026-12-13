'use client';
import { useEffect, useState } from 'react';

/** Top reading-progress bar, "scrolled" flag for the header and a back-to-top button. */
export default function ScrollUi() {
  const [pct, setPct] = useState(0);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setPct(max > 0 ? (h.scrollTop / max) * 100 : 0);
      setShowTop(h.scrollTop > 600);
      h.setAttribute('data-scrolled', String(h.scrollTop > 8));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <>
      <div aria-hidden className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent"><div className="h-full bg-gradient-to-r from-brand to-accent transition-[width] duration-100" style={{ width: `${pct}%` }} /></div>
      <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-5 left-4 z-30 grid h-11 w-11 place-items-center rounded-full bg-white text-lg shadow-lg ring-1 ring-slate-200 transition-all duration-300 hover:-translate-y-1 dark:bg-slate-800 dark:ring-slate-700 ${showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}>↑</button>
    </>
  );
}
