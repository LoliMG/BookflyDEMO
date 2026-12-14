import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { Loader } from '../../components/UI/Loader/Loader';
import { useAuth } from '../../contexts/AuthContext';
import { useLibrary } from '../../contexts/LibraryContext';
import { IconButton } from '../../components/UI/IconButton/IconButton';
import { api } from '../../helpers/api';
import { useSubmit } from '../../hooks/useSubmit';
import { NotFound } from '../NotFound/NotFound';
import { BookDetail } from './BookDetail';
import { BookLayout } from './BookLayout';
import { SendToFriends } from '../../components/SendToFriends/SendToFriends';
import { bookflyLink } from '../../helpers/share';

/** Ficha de un libro del catálogo para quien no lo tiene (o no tiene cuenta) */
function PublicBook({ book }) {
  const { user } = useAuth();
  const { reload, wishlist } = useLibrary();
  const location = useLocation();
  const add = useSubmit();
  const wished = wishlist.some((b) => b.id === book.id);
  const toLibrary = (status) => add.run(async () => { await api(`/books/${book.id}/library`, { method: 'POST', body: { status } }); await reload(); });
  const unwish = () => add.run(async () => { await api(`/books/${book.id}`, { method: 'DELETE' }); await reload(); });
  const navigate = useNavigate();
  const removeFromCatalog = () => {
    if (!window.confirm(`¿Borrar «${book.title}» del catálogo? Solo se puede si ningún lector lo tiene. No se puede deshacer.`)) return;
    add.run(async () => {
      await api(`/admin/books/${book.id}`, { method: 'DELETE' });
      navigate('/explore', { replace: true });
    });
  };

  const actions = user ? (
    <>
      <IconButton icon="heart" filled={wished} label={wished ? 'Quitar de deseados' : 'Añadir a deseados'} disabled={add.busy}
        onClick={wished ? unwish : () => toLibrary('deseado')} className="border-rose text-rose hover:bg-rose/15" />
      <SendToFriends what="este libro" message={`📖 **${book.title}**${book.author ? ` — ${book.author}` : ''}\n${bookflyLink(`/books/${book.id}`, 'Ver el libro en Bookfly')}`} label="Enviar por mensaje" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-lg text-mist transition hover:border-aurora hover:text-aurora">✉</SendToFriends>
      {user.role === 'admin' && <IconButton icon="trash" label="Borrar del catálogo" disabled={add.busy} onClick={removeFromCatalog}
        className="border-line text-mist hover:border-rose hover:text-rose" />}
      <IconButton icon="plus" label="Añadir a mi colección" disabled={add.busy} onClick={() => toLibrary('pendiente')}
        className="border-moon bg-moon text-night hover:shadow-[0_0_20px_rgb(255_215_122/0.5)]" />
      {add.error && <p role="alert" className="absolute top-full right-0 mt-2 w-64 text-right text-sm text-rose">{add.error}</p>}
    </>
  ) : (
    <IconButton as={Link} to="/login" state={{ from: location.pathname }} icon="plus" label="Entra para añadirlo a tu colección"
      className="border-moon bg-moon text-night" />
  );

  return <BookLayout book={book} actions={actions} />;
}

/** /books/:id — pública. Si el libro está en tu colección ves tu ficha; si no, la del catálogo. Debajo, la comunidad. */
export function BookPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { books, status } = useLibrary();
  const mine = books.find((b) => b.id === Number(id));
  const [data, setData] = useState({ status: 'loading' });

  useEffect(() => {
    // Se vuelve a pedir cuando cambia tu libro: así tu valoración entra en la media
    api(`/catalog/${id}`)
      .then((book) => setData({ status: 'ready', book }))
      .catch((err) => setData({ status: err.status === 404 ? 'missing' : 'error', error: err.message }));
  }, [id, mine]);

  if ((user && !user.deletes_at && status === 'loading') || data.status === 'loading') return <Loader />;
  if (data.status === 'missing') return <NotFound message="Este libro no existe o se ha borrado." />;
  if (data.status === 'error') return <p role="alert" className="text-rose">{data.error}</p>;

  return (
    <>
      {mine ? <BookDetail book={mine} catalog={data.book} /> : <PublicBook book={data.book} />}
    </>
  );
}
