import { useState } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../../contexts/LibraryContext';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { BookCover } from '../../components/BookCover/BookCover';
import { ConfirmModal } from '../../components/UI/ConfirmModal/ConfirmModal';
import { api, coverUrl } from '../../helpers/api';
import { QuoteForm } from './components/QuoteForm';
import { ShareQuote } from '../../components/ShareQuote/ShareQuote';
import { QuoteCard } from '../../components/QuoteCard/QuoteCard';
import { normalize } from '../../helpers/text';
import { SendToFriends } from '../../components/SendToFriends/SendToFriends';
import { quoteMessage } from '../../helpers/share';
import { EmptySky } from '../../components/UI/EmptySky/EmptySky';

export function Quotes() {
  const { quotes, books, reload } = useLibrary();
  // { type: 'add' } | { type: 'edit', quote } | { type: 'delete', quote } | null
  const [modal, setModal] = useState(null);
  // La cita destacada cambia cada día; "Otra cita" pasa a la siguiente
  const [featuredIndex, setFeaturedIndex] = useState(() => Math.floor(Date.now() / 86_400_000));
  const close = () => setModal(null);
  const [shareError, setShareError] = useState(null);
  const [bookFilter, setBookFilter] = useState('');
  const [search, setSearch] = useState('');
  const privateCount = quotes.filter((q) => !q.is_public && !q.source_id).length; // las guardadas de otros no se comparten
  // Pública ↔ privada con un clic (la cita se guarda igual, solo cambia is_public)
  const toggleShared = async (quote) => {
    setShareError(null);
    try {
      await api(`/quotes/${quote.id}`, {
        method: 'PUT',
        body: { text: quote.text, book_id: quote.book_id, location: quote.location, is_public: !quote.is_public },
      });
      await reload();
    } catch (err) {
      setShareError(err.message);
    }
  };

  const bookById = Object.fromEntries(books.map((b) => [b.id, b]));
  // Libros que tienen alguna cita, para el desplegable (sin repetir, por título)
  const quotedBooks = [...new Map(quotes.map((q) => [q.book_id, q.book_title])).entries()].sort((a, b) => a[1].localeCompare(b[1], 'es'));
  const q = normalize(search.trim());
  const visible = quotes.filter((x) => (!bookFilter || x.book_id === Number(bookFilter))
    && (!q || [x.text, x.book_title, x.author].some((t) => normalize(t ?? '').includes(q))));
  const featured = quotes[featuredIndex % quotes.length];
  const featuredBook = featured && bookById[featured.book_id];

  return (
    <>
      <PageHeader title="Mis citas" as="h2">
        {privateCount > 0 && (
          <button type="button" className="btn-ghost" onClick={() => setModal({ type: 'publish' })} title={`Compartir con la comunidad tus ${privateCount} citas privadas`}>✦ Hacer públicas todas</button>
        )}
        <button type="button" className="btn-primary" onClick={() => setModal({ type: 'add' })}>+ Guardar cita</button>
      </PageHeader>

      {featured && (
        <section aria-label="Cita destacada" className="relative mb-10 overflow-hidden rounded-3xl border border-line/70 bg-dusk">
          {featuredBook?.cover && (
            <img src={coverUrl(featuredBook.cover)} alt="" className="absolute inset-0 size-full scale-125 object-cover opacity-35 blur-2xl" />
          )}
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-night/90 via-night/60 to-night/20" />
          <div className="relative flex flex-col items-center gap-8 p-6 sm:p-10 md:flex-row">
            {featuredBook && (
              <Link to={`/books/${featuredBook.id}`} className="w-36 shrink-0 -rotate-3 transition hover:rotate-0 md:w-44">
                <BookCover book={featuredBook} className="shadow-2xl shadow-night ring-1 ring-moon/40" />
              </Link>
            )}
            <figure className="flex-1">
              <p className="mb-3 text-xs tracking-[0.4em] text-aurora">✦ CITA DEL DÍA</p>
              <blockquote className="font-quote text-xl leading-snug whitespace-pre-line text-starlight sm:text-2xl lg:text-3xl">
                «{featured.text.trim()}»
              </blockquote>
              <figcaption className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                <Link to={`/books/${featured.book_id}`} className="font-serif text-xl font-semibold text-moon hover:underline">{featured.book_title}</Link>
                <Link to={`/authors/${featured.author_id}`} className="text-mist hover:underline">{featured.author}</Link>
                {quotes.length > 1 && (
                  <button type="button" onClick={() => setFeaturedIndex((i) => i + 1)} className="btn-ghost ml-auto text-sm">Otra cita ↻</button>
                )}
                <ShareQuote quote={featured} className={`btn-ghost text-sm ${quotes.length > 1 ? '' : 'ml-auto'}`} />
              </figcaption>
            </figure>
          </div>
        </section>
      )}

      {/* Tarjetas alargadas: más anchas que altas, fondo translúcido para que se vea el cielo */}
      {quotes.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-3">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar en tus citas…" aria-label="Buscar en tus citas" className="field max-w-sm flex-1" />
          <select value={bookFilter} onChange={(e) => setBookFilter(e.target.value)} aria-label="Filtrar por libro" className="field w-auto max-w-xs">
            <option value="">Todos los libros</option>
            {quotedBooks.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select>
        </div>
      )}
      {quotes.length > 0 && visible.length === 0 && <p className="text-mist">No hay citas con ese filtro.</p>}
      <ul className="grid gap-5 lg:grid-cols-2">
        {visible.map((quote) => (
          <QuoteCard key={quote.id} quote={quote} cover={quote.book_cover ?? bookById[quote.book_id]?.cover}
            meta={quote.source_id
              ? <>guardada de {quote.source_username ? <Link to={`/u/${quote.source_username}`} title={quote.source_name} className="hover:text-aurora">@{quote.source_username}</Link> : 'la comunidad'}</>
              : null}>
            {!quote.source_id && (
              <button type="button" aria-pressed={Boolean(quote.is_public)}
                aria-label={quote.is_public ? 'Dejar de compartir con la comunidad' : 'Compartir con la comunidad'}
                title={quote.is_public ? 'Pública: la ve la comunidad. Clic para hacerla privada' : 'Privada. Clic para compartirla con la comunidad'}
                onClick={() => toggleShared(quote)} className={`rounded-full px-2.5 py-1.5 hover:bg-dusk-2 ${quote.is_public ? 'text-aurora' : 'hover:text-aurora'}`}>
                {quote.is_public ? '✦' : '✧'}
              </button>
            )}
            <ShareQuote quote={quote} className="rounded-full px-2.5 py-1.5 hover:bg-dusk-2 hover:text-aurora" />
            <SendToFriends what="esta cita" message={quoteMessage(quote)} label="Enviar por mensaje" className="rounded-full px-2.5 py-1.5 hover:bg-dusk-2 hover:text-aurora">✉</SendToFriends>
            <button type="button" aria-label="Editar cita" title="Editar" onClick={() => setModal({ type: 'edit', quote })} className="rounded-full px-2.5 py-1.5 hover:bg-dusk-2 hover:text-aurora">✎</button>
            <button type="button" aria-label="Borrar cita" title="Borrar" onClick={() => setModal({ type: 'delete', quote })} className="rounded-full px-2.5 py-1.5 hover:bg-dusk-2 hover:text-rose">🗑</button>
          </QuoteCard>
        ))}
      </ul>
      {shareError && <p role="alert" className="mt-4 text-rose">{shareError}</p>}
      {quotes.length === 0 && <EmptySky className="mt-8">Aún no has guardado ninguna cita.</EmptySky>}

      {modal?.type === 'add' && <QuoteForm onClose={close} />}
      {modal?.type === 'edit' && <QuoteForm quote={modal.quote} onClose={close} />}
      {modal?.type === 'publish' && (
        <ConfirmModal
          title="Hacer públicas todas"
          message={`Tus ${privateCount} citas privadas se verán en Citas y en tu perfil. Luego puedes ocultar cada una con ✦.`}
          confirmLabel="Hacer públicas"
          onConfirm={async () => {
            await api('/quotes/public', { method: 'PUT' });
            await reload();
          }}
          onClose={close}
        />
      )}
      {modal?.type === 'delete' && (
        <ConfirmModal
          title="Borrar cita"
          message="¿Seguro que quieres borrar esta cita? No se puede deshacer."
          onConfirm={async () => {
            await api(`/quotes/${modal.quote.id}`, { method: 'DELETE' });
            await reload();
          }}
          onClose={close}
        />
      )}
    </>
  );
}
