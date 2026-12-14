import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Avatar } from '../Avatar/Avatar';
import { BookCover } from '../BookCover/BookCover';
import { api } from '../../helpers/api';
import { normalize } from '../../helpers/text';

const MAX = 5;

/** Buscador del navbar: mientras escribes enseña libros y perfiles; Enter lleva a Explorar con todos los resultados */
export function NavSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [catalog, setCatalog] = useState(null); // se pide la primera vez que alguien entra en el buscador
  const [found, setFound] = useState({ q: '', people: [] }); // perfiles de la última búsqueda en el servidor
  const box = useRef(null);
  const navigate = useNavigate();
  const q = text.trim();
  const people = found.q === q ? found.people : [];

  // Los perfiles se buscan en el servidor; espera a que dejes de teclear un momento
  useEffect(() => {
    if (q.length < 2) return;
    let alive = true;
    const t = setTimeout(() => api(`/users?q=${encodeURIComponent(q)}`).then((r) => alive && setFound({ q, people: r })).catch(() => {}), 250);
    return () => { alive = false; clearTimeout(t); };
  }, [q]);

  const loadCatalog = () => {
    // shortcut: trae todo el catálogo y filtra aquí; con miles de libros, una búsqueda en el servidor
    if (!catalog) api('/catalog').then(setCatalog).catch(() => setCatalog([]));
    setOpen(true);
  };

  const n = normalize(q);
  const books = q.length < 2 || !catalog ? [] : catalog
    .filter((b) => [b.title, b.author, b.series].some((t) => normalize(t ?? '').includes(n)))
    .slice(0, MAX);
  const showList = open && q.length >= 2;

  const submit = (e) => {
    e.preventDefault();
    if (!q) return;
    setOpen(false);
    navigate(`/explore?q=${encodeURIComponent(q)}`);
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      ref={box}
      onBlur={(e) => !box.current.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      className="relative"
    >
      <input
        type="search"
        value={text}
        onChange={(e) => { setText(e.target.value); setOpen(true); }}
        onFocus={loadCatalog}
        placeholder="Libros o lectores…"
        aria-label="Buscar libros o perfiles"
        className="rounded-full border border-line/70 bg-dusk/70 px-4 py-1.5 text-sm text-starlight placeholder:text-mist/80 transition focus:border-aurora/70 focus:outline-none max-md:w-full md:w-52 md:focus:w-72"
      />
      {showList && (
        // Al elegir un resultado se cierra
        <div onClick={(e) => e.target.closest('a') && setOpen(false)} className="z-30 mt-2 overflow-hidden max-md:static md:absolute md:right-0 md:w-80 rounded-2xl border border-line/70 bg-dusk/95 p-2 shadow-2xl shadow-night backdrop-blur-lg">
          {books.length > 0 && (
            <Group title="Libros">
              {books.map((b) => (
                <Link key={b.id} to={`/books/${b.id}`} className={ITEM}>
                  <span className="w-8 shrink-0"><BookCover book={b} className="rounded" /></span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-starlight">{b.title}</span>
                    <span className="block truncate text-xs text-mist">{b.author}</span>
                  </span>
                </Link>
              ))}
            </Group>
          )}
          {people.length > 0 && (
            <Group title="Lectores">
              {people.slice(0, MAX).map((p) => (
                <Link key={p.id} to={`/u/${p.username}`} className={ITEM}>
                  <Avatar user={p} className="size-8 text-sm" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-starlight">{p.display_name}</span>
                    <span className="block truncate text-xs text-mist">@{p.username}</span>
                  </span>
                </Link>
              ))}
            </Group>
          )}
          {books.length === 0 && people.length === 0 && <p className="px-3 py-2 text-sm text-mist">Nada con «{q}».</p>}
          <button type="submit" className="mt-1 w-full rounded-xl px-3 py-2 text-left text-sm text-aurora hover:bg-night/60">
            Ver todos los libros con «{q}» →
          </button>
        </div>
      )}
    </form>
  );
}

const ITEM = 'flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-night/60 focus-visible:bg-night/60';

function Group({ title, children }) {
  return (
    <section aria-label={title} className="mb-1">
      <p className="px-3 pt-1 pb-1 text-[0.65rem] tracking-[0.25em] text-moon uppercase">{title}</p>
      {children}
    </section>
  );
}
