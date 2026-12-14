import { useEffect, useState } from 'react';
import { DEMO_NOTICE } from '../../helpers/api';

const PORTFOLIO_URL = 'https://loli-mariscal.vercel.app';
const NOTICE_MS = 3000;

/** Franja fija del modo demo y aviso breve cuando se intenta guardar algo */
export function DemoBanner() {
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    let timer;
    const show = (e) => {
      setNotice(e.detail);
      clearTimeout(timer);
      timer = setTimeout(() => setNotice(null), NOTICE_MS);
    };
    window.addEventListener(DEMO_NOTICE, show);
    return () => {
      window.removeEventListener(DEMO_NOTICE, show);
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <p className="relative z-30 bg-moon px-4 py-1.5 text-center text-sm font-semibold text-night">
        ✦ Demo de solo lectura con datos de ejemplo · Entras como Alba, una lectora de ejemplo ·{' '}
        <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Ver portfolio</a>
      </p>
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 max-md:bottom-20 flex justify-center px-4">
        {notice && <p className="glass rounded-full px-5 py-2.5 text-sm text-starlight shadow-2xl shadow-night ring-1 ring-moon/50">🔒 {notice}</p>}
      </div>
    </>
  );
}
