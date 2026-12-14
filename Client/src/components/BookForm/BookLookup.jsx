import { useState } from 'react';
import { api } from '../../helpers/api';

/**
 * Buscador de libros por título o ISBN (Google Books / Open Library, a través del Server).
 * Al elegir un resultado llama a onPick({ title, author, pages, synopsis, isbn, cover }).
 */
export function BookLookup({ onPick }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [status, setStatus] = useState(null); // null | 'buscando' | mensaje de error

  const search = async () => {
    if (q.trim().length < 2) return;
    setStatus('buscando');
    try {
      setResults(await api(`/lookup?q=${encodeURIComponent(q.trim())}`));
      setStatus(null);
    } catch (err) {
      setResults(null);
      setStatus(err.message);
    }
  };

  return (
    <div className="rounded-2xl bg-dusk-2/50 p-4 ring-1 ring-line/60 sm:col-span-6">
      <div className="flex gap-2">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          // Enter busca en vez de enviar el formulario del libro
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } }}
          placeholder="Busca por título o ISBN para rellenarlo solo…"
          aria-label="Buscar libro por título o ISBN"
          className="field"
          autoFocus
        />
        <button type="button" onClick={search} disabled={status === 'buscando'} className="btn-ghost shrink-0">
          {status === 'buscando' ? 'Buscando…' : 'Buscar'}
        </button>
      </div>
      {status && status !== 'buscando' && <p role="alert" className="mt-2 text-sm text-rose">{status}</p>}
      {results?.length === 0 && <p className="mt-2 text-sm text-mist">No he encontrado nada. Prueba con el ISBN o rellénalo a mano.</p>}
      {results?.length > 0 && (
        <ul className="mt-3 grid max-h-64 gap-2 overflow-y-auto pr-1">
          {results.map((r, i) => (
            <li key={`${r.isbn ?? r.title}-${i}`}>
              <button
                type="button"
                onClick={() => { onPick(r); setResults(null); }}
                className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-nebula/20"
              >
                {r.cover
                  ? <img src={r.cover} alt="" className="h-16 w-11 shrink-0 rounded object-cover ring-1 ring-line" />
                  : <span aria-hidden="true" className="grid h-16 w-11 shrink-0 place-items-center rounded bg-dusk text-mist ring-1 ring-line">✦</span>}
                <span className="min-w-0">
                  <span className="block truncate font-serif text-lg text-starlight">{r.title}</span>
                  <span className="block truncate text-sm text-mist">
                    {[r.author, r.pages && `${r.pages} págs.`, r.isbn].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
