import { useState } from 'react';
import { STATUSES } from '../../../data/statuses';
import { api } from '../../../helpers/api';
import { useLibrary } from '../../../contexts/LibraryContext';
import { SORTS } from '../hooks/useBookFilters';
import { RandomQuote } from './RandomQuote';

const TABS = [['todos', 'Todos'], ...Object.entries(STATUSES).map(([value, { label }]) => [value, label])];

/** Fila de una lista del panel (estanterías y estados): marcada en dorado, con su número a la derecha */
const rowClass = (active) => `flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition ${
  active ? 'bg-moon/15 text-moon font-semibold' : 'text-mist hover:bg-dusk-2 hover:text-aurora'
}`;

function Section({ title, action, children }) {
  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between px-3">
        <h2 className="font-display text-xs tracking-[0.2em] text-mist uppercase">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Buscador y orden: van encima de las portadas */
export function BookSearchBar({ filters }) {
  const { search, setSearch, sort, setSort } = filters;
  return (
    <div className="mb-6 flex gap-3">
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por título, autor o saga…"
        aria-label="Buscar libros"
        className="field"
      />
      <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar" className="field w-auto shrink-0">
        {Object.entries(SORTS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </div>
  );
}

/** Panel lateral: estanterías propias, estado, género y una cita al azar */
export function BookFilters({ filters, genres, counts }) {
  const { labels: shelves, reload } = useLibrary();
  const [newShelf, setNewShelf] = useState(null); // null = cerrado; texto = escribiendo
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false); // modo Editar: renombrar y borrar; fuera de él, las filas solo filtran

  // Al pulsar Intro o salir del campo; si no cambió, no hace nada
  const renameShelf = async (e, shelf) => {
    e.preventDefault();
    const input = e.currentTarget.elements?.name ?? e.currentTarget;
    const name = input.value.trim();
    if (!name || name === shelf.name) return (input.value = shelf.name);
    try {
      await api(`/labels/${shelf.id}`, { method: 'PUT', body: { name } });
      await reload();
      setError(null);
    } catch (err) {
      input.value = shelf.name;
      setError(err.message);
    }
  };

  const createShelf = async (e) => {
    e.preventDefault();
    try {
      const shelf = await api('/labels', { method: 'POST', body: { name: newShelf } });
      await reload();
      setNewShelf(null);
      setError(null);
      filters.setShelf(shelf.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteShelf = async (shelf) => {
    if (!confirm(`¿Borrar la estantería "${shelf.name}"? Los libros no se borran.`)) return;
    try {
      await api(`/labels/${shelf.id}`, { method: 'DELETE' });
      if (filters.shelf === shelf.id) filters.setShelf(null);
      await reload();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Section title="Estanterías" action={shelves.length > 0 && (
        <button type="button" aria-pressed={editing} onClick={() => { setEditing(!editing); setError(null); }} className="text-xs text-aurora hover:text-moon">
          {editing ? 'Listo' : 'Editar'}
        </button>
      )}>
        <ul className="grid gap-0.5">
          <li>
            <button type="button" aria-pressed={!filters.shelf} onClick={() => filters.setShelf(null)} className={rowClass(!filters.shelf)}>
              Toda la colección <span className="opacity-70">{counts.todos}</span>
            </button>
          </li>
          {shelves.map((s) => {
            // «Favoritos» es la del corazón de las fichas: no se renombra ni se borra (el corazón dejaría de encontrarla)
            const favorites = s.name.toLowerCase() === 'favoritos';
            const label = <>{favorites && <span aria-hidden="true" className="text-rose">♥ </span>}{s.name}</>;
            return (
              <li key={s.id}>
                {!editing ? (
                  <button type="button" aria-pressed={filters.shelf === s.id} onClick={() => filters.setShelf(s.id)} className={rowClass(filters.shelf === s.id)}>
                    <span className="truncate">{label}</span> <span className="opacity-70">{s.books}</span>
                  </button>
                ) : favorites ? (
                  <p className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm text-mist" title="La usa el corazón de las fichas">
                    <span>{label}</span> <span className="text-xs">fija</span>
                  </p>
                ) : (
                  <form onSubmit={(e) => renameShelf(e, s)} className="flex items-center gap-1 px-1 py-0.5">
                    <input name="name" defaultValue={s.name} required maxLength={60} aria-label={`Nombre de la estantería ${s.name}`}
                      onBlur={(e) => renameShelf(e, s)} className="field py-1 text-sm" />
                    <button type="button" onClick={() => deleteShelf(s)} aria-label={`Borrar la estantería ${s.name}`} title="Borrar estantería"
                      className="shrink-0 rounded-full px-2 py-1 text-mist hover:bg-rose/15 hover:text-rose">🗑</button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
        {newShelf === null ? (
          <button type="button" onClick={() => setNewShelf('')} className="mt-1 px-3 py-1 text-sm text-aurora hover:text-moon">+ Nueva estantería</button>
        ) : (
          <form onSubmit={createShelf} className="mt-2 flex gap-2 px-1">
            <input
              value={newShelf}
              onChange={(e) => setNewShelf(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setNewShelf(null)}
              required
              maxLength={60}
              placeholder="Relecturas, Para el verano…"
              aria-label="Nombre de la nueva estantería"
              className="field py-1 text-sm"
              autoFocus
            />
            <button type="submit" className="btn-ghost shrink-0 px-3 py-1 text-sm">Crear</button>
          </form>
        )}
        {error && <p role="alert" className="mt-1 px-3 text-xs text-rose">{error}</p>}
      </Section>

      <Section title="Estado">
        <ul className="grid gap-0.5">
          {TABS.map(([value, label]) => (
            <li key={value}>
              <button type="button" aria-pressed={filters.status === value} onClick={() => filters.setStatus(value)} className={rowClass(filters.status === value)}>
                {label} <span className="opacity-70">{counts[value] ?? 0}</span>
              </button>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Género">
        <select value={filters.genre} onChange={(e) => filters.setGenre(e.target.value)} aria-label="Género" className="field py-1.5 text-sm">
          <option value="">Todos los géneros</option>
          {genres.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </Section>




      <RandomQuote />

      {filters.active > 0 && (
        <button type="button" onClick={filters.clear} className="btn-ghost text-sm">Quitar filtros ({filters.active})</button>
      )}
    </div>
  );
}
