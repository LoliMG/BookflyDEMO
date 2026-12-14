import { useState } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../../contexts/LibraryContext';
import { useCatalog } from '../../hooks/useCatalog';
import { Loader } from '../../components/UI/Loader/Loader';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { CoverFan } from '../../components/CoverFan/CoverFan';
import { Stars } from '../../components/UI/Stars/Stars';
import { averageRating, formatRating, normalize, plural } from '../../helpers/text';

/** /me/authors — los autores de tu colección */
export function Authors() {
  const { authors: all, books } = useLibrary();
  const authors = all.filter((a) => a.books > 0); // la lista trae todo el catálogo; aquí solo los de tu biblioteca
  return <AuthorIndex title="Autores" authors={authors} booksBy={Object.groupBy(books, (b) => b.author_id)} />;
}

/** /authors — todos los autores del catálogo de la comunidad, salgan o no en tu colección */
export function CommunityAuthors() {
  const { books, status, error } = useCatalog();
  if (status === 'loading') return <Loader />;
  if (status === 'error') return <p role="alert" className="text-rose">{error}</p>;
  const booksBy = Object.groupBy(books, (b) => b.author_id);
  const authors = Object.values(booksBy).map((list) => ({ id: list[0].author_id, name: list[0].author }));
  return <AuthorIndex title="Autores de la comunidad" authors={authors} booksBy={booksBy} />;
}

/** Buscador, índice alfabético y tarjetas de autor con sus portadas y su valoración media */
function AuthorIndex({ title, authors, booksBy }) {
  const [search, setSearch] = useState('');
  const visible = authors.filter((a) => normalize(a.name).includes(normalize(search.trim())));
  // Autores agrupados por su inicial (sin tilde), en orden alfabético
  const byLetter = Object.entries(Object.groupBy(visible, (a) => (/[a-z]/.test(normalize(a.name)[0]) ? normalize(a.name)[0].toUpperCase() : '#')))
    .sort(([a], [b]) => a.localeCompare(b));

  return (
    <>
      <PageHeader title={title} as="h2" />

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar un autor…"
        aria-label="Buscar autores"
        className="field mb-4"
      />

      <nav aria-label="Índice alfabético" className="mb-8 flex flex-wrap justify-center gap-1">
        {byLetter.map(([letter]) => (
          <a key={letter} href={`#letra-${letter}`} className="grid size-9 place-items-center rounded-full font-display text-mist transition hover:bg-nebula/25 hover:text-moon">
            {letter}
          </a>
        ))}
      </nav>

      {byLetter.map(([letter, list]) => (
        <section key={letter} id={`letra-${letter}`} className="mb-10 scroll-mt-24">
          <h2 className="mb-4 flex items-center gap-4 text-4xl">
            {letter}
            <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-line to-transparent" />
          </h2>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {list.map((author) => {
              const own = booksBy[author.id] ?? [];
              const avg = averageRating(own);
              return (
                <li key={author.id}>
                  <Link
                    to={`/authors/${author.id}`}
                    className="group card flex h-full flex-col items-center gap-1 px-3 pt-6 pb-4 text-center hover:border-aurora/60 hover:shadow-[0_0_30px_rgb(159_230_255/0.15)]"
                  >
                    {own.length > 0 ? (
                      // Primero las portadas mejor valoradas
                      <CoverFan books={own.toSorted((a, b) => (b.rating ?? 0) - (a.rating ?? 0))} />
                    ) : (
                      <span aria-hidden="true" className="grid h-32 w-24 place-items-center rounded-md border border-dashed border-line font-display text-4xl text-line">
                        {letter}
                      </span>
                    )}
                    <span className="mt-2 font-serif text-xl leading-tight font-semibold text-starlight group-hover:text-moon">{author.name}</span>
                    <span aria-hidden="true" className="text-xs text-moon">· ✦ ·</span>
                    <span className="flex items-center gap-2 text-sm text-mist">
                      {plural(own.length, 'libro', 'libros')}
                      {avg > 0 ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-display text-lg text-moon">{formatRating(avg)}</span>
                          <Stars rating={Math.round(avg)} className="text-xs" />
                        </>
                      ) : (
                        <span className="text-xs text-mist italic">· sin valorar</span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {visible.length === 0 && <p className="py-12 text-center text-mist">Ningún autor coincide con la búsqueda.</p>}
    </>
  );
}
