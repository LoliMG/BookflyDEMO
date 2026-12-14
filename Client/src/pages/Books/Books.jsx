import { useState } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../../contexts/LibraryContext';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { BookFilters, BookSearchBar } from './components/BookFilters';
import { PagedGallery } from './components/PagedGallery';
import { ReadingNow } from './components/ReadingNow';
import { RequestForm } from './components/RequestForm';
import { QuickAdd } from './components/QuickAdd';
import { useBookFilters } from './hooks/useBookFilters';

export function Books() {
  const { books } = useLibrary();
  const filters = useBookFilters(books);
  const [modal, setModal] = useState(null); // null | 'request'
  const [showFilters, setShowFilters] = useState(false); // solo en pantallas pequeñas; en grandes el panel siempre se ve

  const genres = [...new Set(books.map((b) => b.genre).filter(Boolean))].sort();
  const counts = Object.groupBy(books, (b) => b.status);

  return (
    <>
      <PageHeader title="Mi colección" as="h2">
        <QuickAdd onRequest={() => setModal('request')} />
      </PageHeader>

      {books.length === 0 && (
        <section className="card mx-auto my-8 max-w-xl p-8 text-center">
          <p aria-hidden="true" className="text-sm tracking-[0.6em] pl-[0.6em] text-moon/80">✦ · ✦</p>
          <h2 className="mt-4 text-2xl">Tu colección está vacía</h2>
          <p className="mt-2 text-mist">Busca tus libros en el catálogo y añádelos con un clic. Si falta alguno, pídelo y Admin lo añadirá.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/explore" className="btn-primary">Explorar el catálogo</Link>
            <button type="button" className="btn-ghost" onClick={() => setModal('request')}>Pedir un libro</button>
          </div>
        </section>
      )}

      <ReadingNow books={counts.leyendo ?? []} />

      {books.length > 0 && <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <aside aria-label="Filtros">
          <button
            type="button"
            aria-expanded={showFilters}
            aria-controls="book-filters"
            onClick={() => setShowFilters((v) => !v)}
            className="btn-ghost w-full lg:hidden"
          >
            Filtros{filters.active > 0 && ` · ${filters.active}`} {showFilters ? '▴' : '▾'}
          </button>
          <div id="book-filters" className={`${showFilters ? 'mt-4' : 'hidden'} lg:sticky lg:top-24 lg:mt-0 lg:block`}>
            <BookFilters
              filters={filters}
              genres={genres}
              counts={{ todos: books.length, ...Object.fromEntries(Object.entries(counts).map(([s, list]) => [s, list.length])) }}
            />
          </div>
        </aside>

        <div className="min-w-0">
          <BookSearchBar filters={filters} />
          {filters.visible.length === 0 ? (
            <p className="py-16 text-center text-mist">No hay libros que coincidan con la búsqueda.</p>
          ) : (
            // La key cambia con cada filtro, búsqueda u orden: la galería vuelve a los primeros 48
            <PagedGallery key={[filters.search, filters.status, filters.genre, filters.shelf, filters.sort].join('|')} books={filters.visible} />
          )}
        </div>
      </div>}

      {modal === 'request' && <RequestForm onClose={() => setModal(null)} />}
    </>
  );
}
