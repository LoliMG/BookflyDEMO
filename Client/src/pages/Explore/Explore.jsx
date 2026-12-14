import { Link, useSearchParams } from 'react-router';
import { useLibrary } from '../../contexts/LibraryContext';
import { CoverFan } from '../../components/CoverFan/CoverFan';
import { ScrollRow } from '../../components/ScrollRow/ScrollRow';
import { CoverTile } from '../../components/CoverTile/CoverTile';
import { Loader } from '../../components/UI/Loader/Loader';
import { useApi } from '../../hooks/useApi';
import { useCatalog } from '../../hooks/useCatalog';
import { normalize, plural } from '../../helpers/text';
import { PagedGallery } from '../Books/components/PagedGallery';
import { PageTitle } from '../../components/PageHeader/PageHeader';
import { Switch } from '../../components/UI/Switch/Switch';

const SORTS = {
  title: ['Título (A-Z)', (a, b) => a.title.localeCompare(b.title, 'es')],
  rating: ['Mejor valorados', (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.readers - a.readers],
  readers: ['Más lectores', (a, b) => b.readers - a.readers || a.title.localeCompare(b.title, 'es')],
  recent: ['Recién llegados', (a, b) => b.id - a.id],
};
const ROW = 12;

/** El catálogo común: buscador, géneros, estanterías para descubrir y, debajo, todo el catálogo */
export function Explore() {
  const { books: catalog, status, error } = useCatalog();
  const { books: mine } = useLibrary();
  const authors = useApi('/catalog/authors').data ?? [];
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const genre = params.get('genero') ?? '';
  const sort = SORTS[params.get('orden')] ? params.get('orden') : 'title';
  // replace: escribir en el buscador no llena el historial del navegador
  const set = (key, value) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true });
  // "Ver todos" de una estantería: ordena el catálogo de abajo y baja hasta él
  const showAll = (order) => { set('orden', order); document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }); };

  // Los que ya tienes llevan tu estado (Leído, Leyendo…), como en tu colección
  const myStatus = new Map(mine.map((b) => [b.id, b.status]));
  const books = catalog.map((b) => ({ ...b, status: myStatus.get(b.id) }));
  const q = normalize(search.trim());
  const filtering = Boolean(q || genre);
  const hideMine = params.has('sin-mios') && mine.length > 0; // "Ocultar mi biblioteca"
  const visible = books
    .filter((b) => !(hideMine && b.status))
    .filter((b) => (!genre || b.genre === genre) && (!q || [b.title, b.author, b.series].some((t) => normalize(t ?? '').includes(q))))
    .sort(SORTS[sort][1]);

  const genres = Object.entries(Object.groupBy(books.filter((b) => b.genre), (b) => b.genre))
    .map(([name, list]) => [name, list.length]).sort((a, b) => b[1] - a[1]);
  const top = (cmp, keep = () => true) => books.filter(keep).sort(cmp).slice(0, ROW);
  const sagas = Object.entries(Object.groupBy(books.filter((b) => b.series), (b) => b.series))
    .filter(([, list]) => list.length > 1)
    .map(([name, list]) => ({ name, books: list.sort((a, b) => (a.series_position ?? 0) - (b.series_position ?? 0)) }))
    .sort((a, b) => b.books.length - a.books.length)
    .slice(0, 8);

  return (
    <>
      <section className="relative -mt-8 pt-12 pb-10 text-center md:-mt-12">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(ellipse_at_50%_0%,rgb(159_230_255/0.22),transparent_65%)]" />
        <p aria-hidden="true" className="text-sm tracking-[0.6em] text-aurora/80">✧ · ✦ · ✧</p>
        <PageTitle>Explorar</PageTitle>
        <h1 className="mt-4 text-4xl tracking-[0.14em] md:text-5xl">Explorar</h1>
        {status === 'ready' && (
          <p className="mt-3 text-mist">
            {plural(books.length, 'libro', 'libros')} · {plural(new Set(books.map((b) => b.author_id)).size, 'autor', 'autores')} · {plural(genres.length, 'género', 'géneros')}
          </p>
        )}
        <input
          type="search"
          value={search}
          onChange={(e) => set('q', e.target.value)}
          placeholder="Busca por título, autor o saga…"
          aria-label="Buscar en el catálogo"
          className="field mx-auto mt-7 max-w-xl rounded-full px-6 py-3 text-lg"
        />
        {genres.length > 0 && (
          <ul aria-label="Géneros" className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-2">
            {genres.map(([name]) => (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={genre === name}
                  onClick={() => set('genero', genre === name ? '' : name)}
                  className={`rounded-full px-3.5 py-1 text-sm ring-1 transition ${genre === name ? 'bg-nebula/30 text-moon ring-nebula' : 'text-mist ring-line/70 hover:text-aurora hover:ring-aurora/60'}`}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {status === 'loading' && <Loader />}
      {status === 'error' && <p role="alert" className="text-rose">{error}</p>}

      {status === 'ready' && !filtering && (
        <>
          <Row title="Lo más leído en Bookfly" books={top(SORTS.readers[1], (b) => b.readers > 0)} onAll={() => showAll('readers')} />
          <Row title="Mejor valorados" books={top(SORTS.rating[1], (b) => b.rating)} onAll={() => showAll('rating')} />
          <Row title="Recién llegados al catálogo" books={top(SORTS.recent[1])} onAll={() => showAll('recent')} />

          {sagas.length > 0 && (
            <Section title="Sagas">
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {sagas.map((s) => (
                  <li key={s.name}>
                    <button type="button" onClick={() => set('q', s.name)} className="group card flex w-full flex-col items-center gap-3 p-5 text-center transition hover:ring-1 hover:ring-aurora/60">
                      <CoverFan books={s.books} />
                      <span className="font-serif text-lg font-semibold text-starlight">{s.name}</span>
                      <span className="text-xs text-mist">{s.books[0].author} · {plural(s.books.length, 'libro', 'libros')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {authors.length > 0 && (
            <Section title="Autores con más lectores">
              <ol className="flex flex-wrap gap-2">
                {authors.map((a, i) => (
                  <li key={a.id}>
                    <button type="button" onClick={() => set('q', a.name)} className="flex items-center gap-2 rounded-full bg-dusk-2/60 py-1.5 pr-4 pl-1.5 text-sm ring-1 ring-line/60 transition hover:text-aurora hover:ring-aurora/60">
                      <span className="flex size-7 items-center justify-center rounded-full bg-night font-display text-xs text-moon">{i + 1}</span>
                      {a.name}
                      <span className="text-xs text-mist">{plural(a.readers, 'lector', 'lectores')}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </Section>
          )}
        </>
      )}

      {status === 'ready' && (
        <Section
          id="catalogo"
          title={filtering ? `${plural(visible.length, 'resultado', 'resultados')}` : 'Todo el catálogo'}
          link={
            <div className="flex items-center gap-3">
              {mine.length > 0 && (
                <Switch checked={hideMine} onChange={(on) => set('sin-mios', on ? '1' : '')}>Ocultar mi biblioteca</Switch>
              )}
              {filtering && <button type="button" onClick={() => setParams({}, { replace: true })} className="text-sm text-mist hover:text-aurora">Quitar filtros ✕</button>}
              <select value={genre} onChange={(e) => set('genero', e.target.value)} aria-label="Filtrar por género" className="field w-auto py-1.5 text-sm">
                <option value="">Todos los géneros</option>
                {genres.map(([name]) => <option key={name} value={name}>{name}</option>)}
              </select>
              <select value={sort} onChange={(e) => set('orden', e.target.value === 'title' ? '' : e.target.value)} aria-label="Ordenar" className="field w-auto py-1.5 text-sm">
                {Object.entries(SORTS).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </div>
          }
        >
          {visible.length
            ? <PagedGallery key={`${q}|${genre}|${sort}|${hideMine}`} books={visible} />
            : (
              <p className="card p-6 text-mist">
                {hideMine
                  ? `Ya tienes todos los libros${search || genre ? ` con «${search || genre}»` : ' del catálogo'} ✦ ¿Echas alguno en falta?`
                  : `No hay ningún libro con «${search || genre}» en el catálogo.`}{' '}
                <Link to="/me" className="text-aurora hover:text-moon">Pídelo desde tu colección</Link> con «Pedir un libro».
              </p>
            )}
        </Section>
      )}
    </>
  );
}

function Section({ id, title, link, children }) {
  return (
    <section id={id} aria-label={title} className="scroll-mt-24 border-t border-line/40 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl tracking-[0.16em] uppercase">{title}</h2>
        {link}
      </div>
      {children}
    </section>
  );
}

/** Estantería que se desliza en horizontal */
function Row({ title, books, onAll }) {
  if (!books.length) return null;
  return (
    <Section title={title} link={<button type="button" onClick={onAll} className="text-sm text-mist hover:text-aurora">Ver todos →</button>}>
      <ScrollRow className="-mx-4 gap-3 px-4 scroll-px-4">
        {books.map((book) => (
          <li key={book.id} className="aspect-[2/3] w-32 shrink-0 snap-start sm:w-36">
            <CoverTile book={book} className="h-full" />
          </li>
        ))}
      </ScrollRow>
    </Section>
  );
}
