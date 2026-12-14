import { useState } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../../contexts/LibraryContext';
import { BookForm } from '../../components/BookForm/BookForm';
import { LibraryEntryForm } from '../../components/BookForm/LibraryEntryForm';
import { useAuth } from '../../contexts/AuthContext';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge';
import { Stars } from '../../components/UI/Stars/Stars';
import { ReadingProgress } from '../../components/UI/ReadingProgress/ReadingProgress';
import { ConfirmModal } from '../../components/UI/ConfirmModal/ConfirmModal';
import { IconButton } from '../../components/UI/IconButton/IconButton';
import { api } from '../../helpers/api';
import { formatDate } from '../../helpers/text';
import { BookLayout } from './BookLayout';
import { SendToFriends } from '../../components/SendToFriends/SendToFriends';
import { bookflyLink } from '../../helpers/share';

/** Tu ficha de un libro de tu colección (BookPage decide si se ve esta o la pública). `catalog` trae la comunidad. */
export function BookDetail({ book, catalog }) {
  const { user } = useAuth();
  const { books, labels, reload } = useLibrary();
  const [modal, setModal] = useState(null); // null | 'edit' | 'catalog' | 'delete'
  const index = books.indexOf(book);

  // Anterior y siguiente en orden alfabético (la lista llega ordenada por título); da la vuelta en los extremos
  const prev = books.at(index - 1);
  const next = books[(index + 1) % books.length];

  const [favError, setFavError] = useState(null);
  const toggleFavorite = async () => {
    setFavError(null);
    try {
      await api(`/books/${book.id}/favorite`, { method: book.favorite ? 'DELETE' : 'PUT' });
      await reload();
    } catch (err) {
      setFavError(err.message);
    }
  };

  const remove = async () => {
    await api(`/books/${book.id}`, { method: 'DELETE' });
    await reload(); // la página pasa sola a la ficha pública
  };

  const actions = (
    <>
      <IconButton icon="heart" filled={book.favorite} aria-pressed={book.favorite} label={book.favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
        onClick={toggleFavorite} className="border-rose text-rose hover:bg-rose/15" />
      {favError && <p role="alert" className="absolute top-full right-0 mt-2 w-64 text-right text-sm text-rose">{favError}</p>}
      <SendToFriends what="este libro" message={`📖 **${book.title}**${book.author ? ` — ${book.author}` : ''}\n${bookflyLink(`/books/${book.id}`, 'Ver el libro en Bookfly')}`} label="Enviar por mensaje" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-lg text-mist transition hover:border-aurora hover:text-aurora">✉</SendToFriends>
      <IconButton icon="edit" label="Editar mi lectura" onClick={() => setModal('edit')} className="border-moon bg-moon text-night hover:shadow-[0_0_20px_rgb(255_215_122/0.5)]" />
      {user.role === 'admin' && <IconButton icon="book" label="Editar ficha del catálogo" onClick={() => setModal('catalog')} className="border-line text-mist hover:border-aurora hover:text-aurora" />}
      <IconButton icon="trash" label="Quitar de mi colección" onClick={() => setModal('delete')} className="border-line text-mist hover:border-rose hover:text-rose" />
    </>
  );

  const shelves = labels.filter((l) => book.labels?.includes(l.id));
  const personal = (
    <>
      <p className="flex flex-wrap items-center gap-1.5 text-sm">
        {shelves.map((l) => <span key={l.id} className="rounded-full bg-dusk-2 px-3 py-0.5 text-mist ring-1 ring-line/60">{l.name}</span>)}
        <button type="button" onClick={() => setModal('edit')} className="rounded-full px-2 py-0.5 text-aurora hover:text-moon">
          {shelves.length ? '✎ Estanterías' : '+ Añadir a una estantería'}
        </button>
      </p>
      {book.status === 'leyendo' && <ReadingProgress book={book} className="max-w-sm" />}
      {(book.started_at || book.finished_at) && (
        <p className="text-sm text-mist">
          {book.started_at && <>Empezado el <time dateTime={book.started_at}>{formatDate(book.started_at)}</time></>}
          {book.started_at && book.finished_at && ' · '}
          {book.finished_at && <>Terminado el <time dateTime={book.finished_at}>{formatDate(book.finished_at)}</time></>}
        </p>
      )}
      {book.review && (
        <section>
          <h2 className="mb-2 text-lg">Mi opinión <span className="text-xs font-normal tracking-normal text-mist normal-case">· pública</span></h2>
          <p className="font-serif text-lg whitespace-pre-line text-starlight/90">{book.review}</p>
        </section>
      )}
      {book.comment && (
        <section>
          <h2 className="mb-2 text-lg">Mis notas <span className="text-xs font-normal tracking-normal text-mist normal-case">· solo tú</span></h2>
          <p className="font-serif text-lg whitespace-pre-line text-starlight/90">{book.comment}</p>
        </section>
      )}
    </>
  );

  return (
    <article>
      <nav className="mb-6 flex items-center gap-2 text-sm sm:gap-3">
        <Link to="/me" className="btn-ghost">Mi colección</Link>
        {books.length > 1 && (
          <>
            {/* En el móvil solo las flechas, para que quepa todo en una fila */}
            <Link to={`/books/${prev.id}`} aria-label="Libro anterior" className="btn-ghost ml-auto max-sm:px-3.5">‹<span className="max-sm:hidden"> Anterior</span></Link>
            <Link to={`/books/${next.id}`} aria-label="Libro siguiente" className="btn-ghost max-sm:px-3.5"><span className="max-sm:hidden">Siguiente </span>›</Link>
          </>
        )}
      </nav>

      <BookLayout
        book={catalog}
        actions={actions}
        badges={<><StatusBadge status={book.status} className="text-sm" /><Stars rating={book.rating} className="text-xl" /></>}
        personal={personal}
      />

      {modal === 'edit' && <LibraryEntryForm book={book} onClose={() => setModal(null)} />}
      {modal === 'catalog' && <BookForm book={book} onClose={() => setModal(null)} />}
      {modal === 'delete' && (
        <ConfirmModal
          title="Quitar de mi colección"
          message={`¿Quitar «${book.title}» de tu colección? Se borrarán tu valoración, notas, opinión y tus citas de este libro. No se puede deshacer.`}
          confirmLabel="Quitar"
          onConfirm={remove}
          onClose={() => setModal(null)}
        />
      )}
    </article>
  );
}
