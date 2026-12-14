import { useEffect, useRef, useState } from 'react';

const ARROW = 'absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-night/80 text-2xl leading-none text-starlight ring-1 ring-line/70 backdrop-blur transition hover:text-moon hover:ring-moon/60';

/**
 * Fila de portadas que se desliza de lado: con el dedo en el móvil o con las flechas.
 * Sin barra de desplazamiento; cada flecha sale solo si hay más libros hacia ese lado.
 */
export function ScrollRow({ children, className = '' }) {
  const list = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = () => {
    const el = list.current;
    if (!el) return;
    const start = el.scrollLeft <= 1;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  };
  // Tras cada render (pueden llegar más libros) y cuando cambia el ancho de la pantalla
  useEffect(update);
  useEffect(() => {
    const observer = new ResizeObserver(update);
    observer.observe(list.current);
    return () => observer.disconnect();
  }, []);

  const move = (dir) => list.current.scrollBy({
    left: dir * list.current.clientWidth * 0.8,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });

  return (
    <div className="relative">
      <ul ref={list} onScroll={update} className={`flex snap-x overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}>
        {children}
      </ul>
      {!edges.start && <button type="button" onClick={() => move(-1)} aria-label="Ver anteriores" className={`${ARROW} left-1`}>‹</button>}
      {!edges.end && <button type="button" onClick={() => move(1)} aria-label="Ver siguientes" className={`${ARROW} right-1`}>›</button>}
    </div>
  );
}
