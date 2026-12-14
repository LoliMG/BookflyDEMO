import { Children, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { coverUrl } from '../../helpers/api';

/**
 * Una cita como página de libro nocturna: el lomo lleva los colores de la portada (difuminada, no se ve) y la cita
 * va como texto impreso. meta va abajo (quién la guardó, likes…) y children son los botones: salen al lado del ⋯ de arriba al pulsarlo.
 * onLike convierte el recuento de me gusta en un botón (corazón hueco; relleno si ya le diste).
 * En la ficha de un libro, showBook={false} quita el título (ya se sabe) y cover pone la portada (esas citas no la traen).
 */
export function QuoteCard({ quote, cover = quote.book_cover, showBook = true, meta, onLike, children, className = '' }) {
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const hasActions = Children.toArray(children).length > 0;

  // Se cierra al pulsar fuera o con Esc (los modales de los botones están dentro de menu, así que pulsar fuera no los cierra)
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !menu.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const spine = cover && <img src={coverUrl(cover)} alt="" loading="lazy" className="absolute inset-0 size-full scale-150 object-cover opacity-70 blur-[3px] saturate-75" />;
  return (
    <li className={`card-glow group relative isolate flex overflow-clip transition-colors duration-500 hover:bg-dusk-2 rounded-l-sm rounded-r-2xl bg-dusk shadow-[inset_0_0_0_1px_rgb(44_55_135/0.4)] ${className}`}>
      {/* Al pasar el ratón, los colores de la portada tiñen un poco el fondo (difuminada y tenue: el texto sigue por encima de 7:1) */}
      {cover && <img src={coverUrl(cover)} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full scale-125 object-cover opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-25" />}
      {showBook
        ? <Link to={`/books/${quote.book_id}`} aria-label={quote.book_title} className="relative w-3 shrink-0 overflow-hidden bg-nebula/25">{spine}</Link>
        : <div aria-hidden="true" className="relative w-3 shrink-0 overflow-hidden bg-nebula/25">{spine}</div>}
      {hasActions && (
        <div ref={menu} className="absolute top-2 right-2 z-10 flex items-center gap-1">
          {/* Pulsar un botón cierra el menú. Se oculta sin desmontarse: así el modal que abra un botón (Denunciar) sigue vivo */}
          <div onClick={() => setOpen(false)} className={`flex items-center gap-0.5 rounded-full bg-dusk-2 px-1 text-base text-starlight shadow-lg ring-1 shadow-night ring-nebula/70 ${open ? '' : 'invisible'}`}>{children}</div>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Opciones de la cita" title="Opciones"
            className={`flex size-8 items-center justify-center rounded-full text-lg leading-none transition hover:bg-dusk-2 hover:text-starlight ${open ? 'bg-dusk-2 text-starlight ring-1 ring-nebula/70' : 'text-mist'}`}>⋯</button>
        </div>
      )}
      <div className="relative min-w-0 flex-1 bg-[linear-gradient(90deg,rgb(6_10_34/0.55),transparent_18%)] py-4 pr-10 pl-5">
        {quote.location && <p className="mb-2 text-center text-xs tracking-[0.2em] text-mist">— {quote.location} —</p>}
        <blockquote className="indent-5 font-quote text-lg leading-relaxed whitespace-pre-line text-starlight/90">{quote.text.trim()}</blockquote>
        {(showBook || meta) && (
          // Pie: título; debajo, autor a la izquierda y quién la guardó a la derecha. Lo separa una línea que se desvanece con una estrella
          <footer className="mt-3">
            <div aria-hidden="true" className="mb-2 flex items-center gap-2 text-[10px] text-moon/70">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-moon/40" />✦<span className="h-px flex-1 bg-gradient-to-l from-transparent to-moon/40" />
            </div>
            <div className="flex items-end justify-between gap-3">
              {showBook && (
                <p className="min-w-0">
                  <Link to={`/books/${quote.book_id}`} className="block truncate font-serif text-base font-semibold text-moon hover:underline">{quote.book_title}</Link>
                  {quote.author && (quote.author_id
                    ? <Link to={`/authors/${quote.author_id}`} className="block truncate text-xs text-mist hover:text-aurora">{quote.author}</Link>
                    : <span className="block truncate text-xs text-mist">{quote.author}</span>)}
                </p>
              )}
              {/* A la derecha: los me gusta encima de quién la guardó */}
              <p className="ml-auto shrink-0 text-right text-xs text-mist">
                {onLike ? (
                  <button type="button" onClick={onLike} aria-pressed={Boolean(quote.liked)} aria-label={`Me gusta (${quote.likes})`} title={quote.liked ? 'Quitar me gusta' : 'Me gusta'}
                    className="mb-0.5 ml-auto flex items-center gap-1 rounded-full px-1.5 text-sm text-rose transition hover:bg-rose/15">
                    <span aria-hidden="true" className="text-base leading-none">{quote.liked ? '♥' : '♡'}</span>{quote.likes > 0 && quote.likes}
                  </button>
                ) : quote.likes > 0 && <span className="block text-sm text-rose" title={`${quote.likes} me gusta`}>♥ {quote.likes}</span>}
                {meta}
              </p>
            </div>
          </footer>
        )}
      </div>
    </li>
  );
}
