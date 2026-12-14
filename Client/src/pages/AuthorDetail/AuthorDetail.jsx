import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../helpers/api';
import { Link, useLocation, useParams } from 'react-router';
import { useLibrary } from '../../contexts/LibraryContext';
import { useCatalog } from '../../hooks/useCatalog';
import { Loader } from '../../components/UI/Loader/Loader';
import { CoverGallery } from '../../components/CoverGallery/CoverGallery';
import { groupSagas, sagaId } from '../../helpers/sagas';
import { averageRating, formatRating, plural } from '../../helpers/text';
import { NotFound } from '../NotFound/NotFound';
import { PageTitle } from '../../components/PageHeader/PageHeader';

export function AuthorDetail() {
  const { id } = useParams();
  const { books: mine } = useLibrary();
  const { books: catalog, status, error, reload } = useCatalog();
  const { user } = useAuth();
  const [renameError, setRenameError] = useState(null);
  const { hash } = useLocation();
  // React Router no baja solo al #ancla, y las sagas no existen hasta que llega el catálogo
  useEffect(() => {
    if (status === 'ready' && hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [status, hash]);
  if (status === 'loading') return <Loader />;
  if (status === 'error') return <p role="alert" className="text-rose">{error}</p>;

  // Todos sus libros del catálogo; en los que están en tu colección se ve tu estado
  const myStatus = new Map(mine.map((b) => [b.id, b.status]));
  const authorBooks = catalog.filter((b) => b.author_id === Number(id)).map((b) => ({ ...b, status: myStatus.get(b.id) }));
  if (authorBooks.length === 0) return <NotFound message="Este autor no existe o aún no tiene libros en el catálogo." />;
  const author = { id: Number(id), name: authorBooks[0].author };
  // Cada saga en su orden, por nombre de saga; los libros sueltos al final
  const sagas = Object.values(groupSagas(authorBooks)).sort((a, b) => a[0].series.localeCompare(b[0].series));
  const standalone = authorBooks.filter((b) => !b.series);
  const avg = averageRating(authorBooks);
  const rename = async () => {
    const name = window.prompt('Nuevo nombre del autor:', author.name)?.trim();
    if (!name || name === author.name) return;
    try {
      await api(`/authors/${author.id}`, { method: 'PUT', body: { name } });
      setRenameError(null);
      await reload();
    } catch (err) {
      setRenameError(err.message);
    }
  };

  return (
    <>
      {/* Cabecera centrada: estrellas, nombre y una línea dorada con libros y media */}
      <header className="mb-10 text-center">
        <p aria-hidden="true" className="mb-3 text-sm tracking-[0.6em] pl-[0.6em] text-aurora/80">✦ · ✧ · ✦</p>
        <PageTitle>{author.name}</PageTitle>
        <h1 className="text-3xl tracking-[0.14em] uppercase md:text-4xl">{author.name}</h1>
        {user?.role === 'admin' && <button type="button" onClick={rename} className="mt-2 text-xs text-mist hover:text-aurora">✎ Corregir el nombre</button>}
        {renameError && <p role="alert" className="mt-2 text-sm text-rose">{renameError}</p>}
        <div className="mt-3 flex items-center justify-center gap-4">
          <span aria-hidden="true" className="h-px w-16 bg-gradient-to-l from-moon/50 to-transparent" />
          <p className="text-xs tracking-[0.25em] text-mist uppercase">
            {plural(authorBooks.length, 'libro', 'libros')}
            {avg > 0 && <> · <span className="text-moon">★ {formatRating(avg)}</span></>}
          </p>
          <span aria-hidden="true" className="h-px w-16 bg-gradient-to-r from-moon/50 to-transparent" />
        </div>
      </header>
      {sagas.map((saga) => (
        <section key={saga[0].series} id={sagaId(saga[0].series)} className="mb-10 scroll-mt-24">
          <h2 className="mb-4 flex items-baseline gap-3 text-2xl">
            {saga[0].series}
            <span className="font-sans text-sm tracking-normal text-mist">{plural(saga.length, 'libro', 'libros')}</span>
          </h2>
          <CoverGallery books={saga} />
        </section>
      ))}
      {standalone.length > 0 && (
        <section className="mb-10">
          {sagas.length > 0 && <h2 className="mb-4 text-2xl">Libros independientes</h2>}
          <CoverGallery books={standalone} />
        </section>
      )}
    </>
  );
}
