import { useEffect, useRef, useState } from 'react';

const DELAY = 300;

/**
 * Sustituye la etiqueta gris del navegador (el atributo title) por una con el estilo de Bookfly, en toda la web.
 * Al pasar el ratón o llegar con el teclado, el title pasa a data-tip (si no, el navegador pintaría también la suya)
 * y, para que el lector de pantalla no lo pierda, a aria-label o aria-description.
 * Va en la capa superior (popover) para verse también encima de las ventanas modales.
 */
export function Tooltip() {
  const box = useRef(null);
  const [tip, setTip] = useState(null); // { text, x, y, below }

  useEffect(() => {
    let current = null;
    let timer;
    const hide = () => {
      clearTimeout(timer);
      current = null;
      setTip(null);
    };
    const show = (el) => {
      if (el.title) {
        const name = el.getAttribute('aria-label');
        if (!name && !el.textContent.trim()) el.setAttribute('aria-label', el.title);
        else if (name !== el.title) el.setAttribute('aria-description', el.title);
        el.dataset.tip = el.title;
        el.removeAttribute('title');
      }
      if (!el.dataset.tip || el === current) return;
      current = el;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (current !== el || !el.isConnected) return;
        const r = el.getBoundingClientRect();
        const below = r.top < 48; // sin sitio arriba (barra superior): debajo
        setTip({ text: el.dataset.tip, x: r.left + r.width / 2, y: below ? r.bottom + 8 : r.top - 8, below });
      }, DELAY);
    };
    const onOver = (e) => {
      if (e.pointerType === 'touch') return; // en el móvil no hay "pasar por encima"
      const el = e.target.closest?.('[title], [data-tip]');
      if (el) show(el);
      else if (current) hide();
    };
    const onFocus = (e) => {
      const el = e.target.closest?.('[title], [data-tip]');
      if (el && e.target.matches(':focus-visible')) show(el);
    };
    const onKey = (e) => e.key === 'Escape' && hide();
    document.addEventListener('pointerover', onOver);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', hide);
    document.addEventListener('pointerdown', hide);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', hide, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('focusout', hide);
      document.removeEventListener('pointerdown', hide);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', hide, true);
    };
  }, []);

  // Se muestra en la capa superior y después se ajusta para no salirse de la pantalla por los lados
  useEffect(() => {
    const el = box.current;
    if (!tip) return el.hidePopover?.();
    el.showPopover?.();
    const half = el.offsetWidth / 2;
    el.style.left = `${Math.min(Math.max(tip.x, half + 8), window.innerWidth - half - 8)}px`;
  }, [tip]);

  return (
    <div
      ref={box}
      popover="manual"
      role="tooltip"
      aria-hidden="true"
      style={{ top: tip?.y ?? 0, translate: tip?.below ? '-50% 0' : '-50% -100%' }}
      className="pointer-events-none fixed inset-auto m-0 max-w-64 border-0 rounded-lg bg-dusk/95 px-2.5 py-1 text-center text-xs leading-snug text-starlight shadow-lg shadow-night ring-1 ring-nebula/50 backdrop-blur"
    >
      {tip?.text}
    </div>
  );
}
