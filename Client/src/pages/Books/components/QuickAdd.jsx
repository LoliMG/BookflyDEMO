import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { BookCover } from '../../../components/BookCover/BookCover';
import { IconButton } from '../../../components/UI/IconButton/IconButton';
import { useLibrary } from '../../../contexts/LibraryContext';
import { api } from '../../../helpers/api';
import { normalize } from '../../../helpers/text';
import { useCatalog } from '../../../hooks/useCatalog';

const MAX = 8;

/** Lista de coincidencias del catálogo (se monta al abrir: entonces se pide el catálogo) */
function Results({ q, onRequest }) {
  const { books: catalog, status } = useCatalog();
  const { books: mine, reload } = useLibrary();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const owned = new Set(mine.map((b) => b.id));
  // shortcut: filtra el catálogo entero aquí, como NavSearch; con miles de libros, búsqueda en el servidor
  const words = normalize(q);
  const found = words ? catalog.filter((b) => normalize(`${b.title} ${b.author} ${b.series ?? ''}`).includes(words)).slice(0, MAX) : [];

  const add = async (book) => {
    setBusy(book.id);
    setError(null);
    try {
      await api(`/books/${book.id}/library`, { method: 'POST', body: { status: 'pendiente' } });
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  if (!words) return <p className="px-3 py-2 text-sm text-mist">Escribe el título, el autor o la saga.</p>;
  if (status === 'loading') return <p className="px-3 py-2 text-sm text-mist">Buscando…</p>;
  return (
    <>
      {error && <p role="alert" className="px-3 py-1 text-sm text-rose">{error}</p>}
      <ul>
        {found.map((b) => (
          <li key={b.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-nebula/15">
            <Link to={`/books/${b.id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <span className="w-8 shrink-0"><BookCover book={b} className="rounded" /></span>
              <span className="min-w-0">
                <span className="block truncate text-sm text-starlight">{b.title}</span>
                <span className="block truncate text-xs text-mist">{b.author}</span>
              </span>
            </Link>
            {owned.has(b.id)
              ? <span className="shrink-0 text-xs text-aurora">En tu colección</span>
              : <IconButton icon="plus" label={`Añadir «${b.title}» a mi colección`} disabled={busy === b.id} onClick={() => add(b)}
                  className="size-9 border-moon text-moon hover:bg-moon hover:text-night" />}
          </li>
        ))}
      </ul>
      <p className="border-t border-line/50 px-3 pt-2 pb-1 text-sm text-mist">
        {found.length === 0 && 'No está en el catálogo. '}
        ¿No lo encuentras? <button type="button" onClick={onRequest} className="text-aurora hover:text-moon">Pídelo</button>
      </p>
    </>
  );
}

/** Botón + de Mi colección: abre un buscador del catálogo con un desplegable para añadir o ver cada libro */
export function QuickAdd({ onRequest }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !box.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  if (!open) {
    return <IconButton icon="plus" label="Añadir un libro a mi colección" onClick={() => setOpen(true)}
      className="border-moon bg-moon text-night hover:shadow-[0_0_20px_rgb(255_215_122/0.5)]" />;
  }
  return (
    <div ref={box} className="relative w-full sm:w-80" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} autoFocus
        placeholder="Busca un libro del catálogo…" aria-label="Buscar un libro para añadir" className="field" />
      <div className="glass absolute right-0 z-20 mt-2 max-h-[60vh] w-full overflow-y-auto rounded-2xl p-1.5 shadow-2xl shadow-night sm:w-96">
        <Results q={text.trim()} onRequest={() => { setOpen(false); onRequest(); }} />
      </div>
    </div>
  );
}
