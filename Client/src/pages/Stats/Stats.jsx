import { Link } from 'react-router';
import { useLibrary } from '../../contexts/LibraryContext';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { CoverFan } from '../../components/CoverFan/CoverFan';
import { ScrollRow } from '../../components/ScrollRow/ScrollRow';
import { CoverTile } from '../../components/CoverTile/CoverTile';
import { STATUSES } from '../../data/statuses';
import { averageRating, formatRating, normalize, plural } from '../../helpers/text';
import { groupSagas } from '../../helpers/sagas';

const NO_GENRE = 'Sin género';
// Color de cada estado en el anillo (los mismos tonos que sus etiquetas)
const RING = { completado: 'var(--color-moon)', leyendo: 'var(--color-aurora)', pendiente: 'var(--color-rose)', abandonado: 'var(--color-mist)' };

const Panel = ({ title, children, className = '' }) => (
  <section className={`card p-6 ${className}`}>
    <h2 className="mb-5 text-2xl">{title}</h2>
    {children}
  </section>
);

export function Stats() {
  const { books, authors: all, quotes, labels } = useLibrary();
  const authors = all.filter((a) => a.books > 0); // solo los autores de tu biblioteca
  const total = books.length || 1; // evita dividir entre 0 con la biblioteca vacía
  const byStatus = Object.groupBy(books, (b) => b.status);
  const count = (s) => byStatus[s]?.length ?? 0;
  const read = byStatus.completado ?? [];
  const pagesRead = read.reduce((sum, b) => sum + (b.pages ?? 0), 0);
  const rated = books.filter((b) => b.rating);
  const avgRating = averageRating(books);
  // Sagas a medias: tienes al menos un libro leído y alguno sin leer (los abandonados no cuentan como pendientes)
  const halfSagas = Object.values(groupSagas(books))
    .filter((list) => list.some((b) => b.status === 'completado') && list.some((b) => b.status === 'pendiente' || b.status === 'leyendo'))
    .map((list) => ({ name: list[0].series, read: list.filter((b) => b.status === 'completado').length, total: list.length, next: list.find((b) => b.status === 'leyendo') ?? list.find((b) => b.status === 'pendiente') }))
    .sort((a, b) => b.read / b.total - a.read / a.total);

  // Anillo: cada estado ocupa un tramo proporcional del círculo
  let acc = 0;
  const ring = Object.keys(STATUSES).map((s) => {
    const from = acc;
    acc += (count(s) / total) * 100;
    return `${RING[s]} ${from}% ${acc}%`;
  });

  const genres = Object.entries(Object.groupBy(books, (b) => b.genre ?? NO_GENRE))
    .map(([genre, list]) => [genre, list.length])
    .sort((a, b) => b[1] - a[1]);
  const topGenre = genres[0]?.[1] ?? 1;

  const ratings = [5, 4, 3, 2, 1].map((r) => [r, rated.filter((b) => b.rating === r).length]);
  const topRating = Math.max(1, ...ratings.map(([, n]) => n));

  // shortcut: se busca la estantería por su nombre; si la renombras, este panel desaparece. Si pasa, marcarla como "favoritos" en la base
  const favoriteShelf = labels.find((l) => normalize(l.name) === 'favoritos');
  const favorites = favoriteShelf ? books.filter((b) => b.labels.includes(favoriteShelf.id)) : [];
  const readBy = Object.groupBy(read, (b) => b.author_id);
  const topAuthors = authors
    .map((a) => ({ ...a, read: readBy[a.id] ?? [] }))
    .filter((a) => a.read.length > 0)
    .sort((a, b) => b.read.length - a.read.length)
    .slice(0, 5);

  const figures = [
    ['Páginas leídas', pagesRead.toLocaleString('es-ES')],
    ['Autores', authors.length],
    ['Sagas a medias', halfSagas.length],
    ['Citas guardadas', quotes.length],
  ];

  return (
    <>
      <PageHeader as="h2" title="Estadísticas" subtitle="Tu biblioteca, vista desde las estrellas" />

      <div className="mb-6 grid gap-6 lg:grid-cols-[auto_1fr]">
        <section aria-label="Estado de lectura" className="card flex flex-col items-center gap-6 p-6 sm:flex-row">
          <div
            role="img"
            aria-label={Object.entries(STATUSES).map(([s, { label }]) => `${label}: ${count(s)}`).join(', ')}
            className="grid size-52 shrink-0 place-items-center rounded-full shadow-[0_0_50px_rgb(139_124_255/0.35)]"
            style={{ background: `conic-gradient(${ring.join(', ')})` }}
          >
            <div className="grid size-40 place-items-center rounded-full bg-night text-center">
              <div>
                <p className="font-display text-5xl text-moon">{books.length}</p>
                <p className="text-sm text-mist">libros</p>
              </div>
            </div>
          </div>
          <ul className="flex flex-col gap-3">
            {Object.entries(STATUSES).map(([s, { label }]) => (
              <li key={s} className="flex items-center gap-3">
                <span aria-hidden="true" className="size-3 rounded-full" style={{ background: RING[s], boxShadow: `0 0 10px ${RING[s]}` }} />
                <span className="w-24 text-starlight">{label}</span>
                <span className="font-display text-2xl text-starlight">{count(s)}</span>
                <span className="text-sm text-mist">{Math.round((count(s) / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </section>

        <dl className="grid grid-cols-2 gap-4">
          {figures.map(([label, value]) => (
            <div key={label} className="card flex flex-col-reverse justify-center p-5">
              <dt className="mt-1 text-sm tracking-widest text-mist uppercase">{label}</dt>
              <dd className="font-display text-4xl text-moon drop-shadow-[0_0_14px_rgb(255_215_122/0.4)] sm:text-5xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {favorites.length > 0 && (
        <Panel title={`Tus favoritos · ${favorites.length}`} className="mb-6">
          <ScrollRow className="-mx-2 gap-4 px-2 scroll-px-2">
            {favorites.map((book) => (
              <li key={book.id} className="w-32 shrink-0 snap-start sm:w-36">
                <CoverTile book={book} className="aspect-[2/3]" />
              </li>
            ))}
          </ScrollRow>
        </Panel>
      )}

      <div className="mb-6 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Panel title="Géneros">
          <ol className="flex flex-col gap-3">
            {genres.map(([genre, n]) => (
              <li key={genre} className="grid grid-cols-[8rem_1fr_2.5rem] items-center gap-3 text-sm sm:grid-cols-[11rem_1fr_3rem]">
                <span className="truncate text-starlight">{genre}</span>
                <span className="h-3 overflow-hidden rounded-full bg-dusk-2" aria-hidden="true">
                  <span className="block h-full rounded-full bg-gradient-to-r from-nebula to-aurora" style={{ width: `${(n / topGenre) * 100}%` }} />
                </span>
                <span className="text-right text-mist">{n}</span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title="Tus valoraciones">
          <p className="mb-4 font-serif text-mist italic">
            Media de <span className="font-display text-2xl text-moon not-italic">{formatRating(avgRating)}</span> estrellas en {plural(rated.length, 'libro valorado', 'libros valorados')}
          </p>
          <ol className="flex h-48 items-end justify-around gap-3">
            {ratings.map(([r, n]) => (
              <li key={r} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-sm text-starlight">{n}</span>
                <span
                  aria-hidden="true"
                  className="w-full max-w-12 rounded-t-xl bg-gradient-to-t from-nebula/40 to-moon shadow-[0_0_16px_rgb(255_215_122/0.35)]"
                  style={{ height: `${(n / topRating) * 100}%` }}
                />
                <span className="text-moon">{r}<span aria-hidden="true">★</span><span className="sr-only"> estrellas</span></span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <div className="mb-6">
        <Panel title={`Sagas a medias · ${halfSagas.length}`}>
          <ul className="grid max-h-80 gap-x-10 gap-y-4 overflow-y-auto pr-2 md:grid-cols-2">
            {halfSagas.map((saga) => (
              <li key={saga.name} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
                <span className="truncate font-serif text-lg text-starlight">{saga.name}</span>
                <span className="text-sm text-mist">{saga.read} de {saga.total}</span>
                <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-dusk-2" aria-hidden="true">
                  <span className="block h-full rounded-full bg-moon" style={{ width: `${(saga.read / saga.total) * 100}%` }} />
                </span>
                <Link to={`/books/${saga.next.id}`} className="col-span-2 truncate text-xs text-aurora hover:text-moon">Sigue con {saga.next.title}</Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {topAuthors.length > 0 && (
        <Panel title="Autores más leídos">
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {topAuthors.map((author, i) => (
              <li key={author.id}>
                <Link to={`/authors/${author.id}`} className="group flex flex-col items-center gap-3 rounded-2xl p-3 text-center transition hover:bg-dusk-2/60">
                  <span className="font-display text-sm text-aurora">#{i + 1}</span>
                  <CoverFan books={author.read.toSorted((a, b) => (b.rating ?? 0) - (a.rating ?? 0))} />
                  <span className="font-serif text-lg leading-tight font-semibold text-starlight group-hover:text-moon">{author.name}</span>
                  <span className="text-xs text-mist">{plural(author.read.length, 'libro leído', 'libros leídos')}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Panel>
      )}
    </>
  );
}
