import { useState } from 'react';
import { Link } from 'react-router';
import { BookCover } from '../../components/BookCover/BookCover';
import { Stars } from '../../components/UI/Stars/Stars';
import { useAuth } from '../../contexts/AuthContext';
import { useLibrary } from '../../contexts/LibraryContext';
import { useCatalog } from '../../hooks/useCatalog';
import { coverUrl } from '../../helpers/api';
import { groupSagas, sagaLink } from '../../helpers/sagas';
import { normalize, plural } from '../../helpers/text';
import { Quotes, Reviews } from './BookCommunity';
import { PageTitle } from '../../components/PageHeader/PageHeader';

const MAX_QUOTES = 5;

/**
 * Esqueleto de la ficha de un libro, la tuya y la del catálogo: cabecera con la portada sobre sus propios colores y
 * los botones redondos en la esquina; debajo los datos, pestañas Sinopsis / Comunidad / Citas y la saga. `book` es el libro del catálogo
 * (con la comunidad); `actions` van en la esquina, `badges` junto al género y `personal` (tu lectura) en Sinopsis.
 */
export function BookLayout({ book, actions, badges, personal }) {
  const { user } = useAuth();
  const cover = coverUrl(book.cover);
  const { quotes: allMine } = useLibrary();
  const myQuotes = allMine.filter((q) => q.book_id === book.id);
  const [tab, setTab] = useState('sinopsis');
  const others = (list) => list.filter((x) => x.user_id !== user?.id); // lo tuyo ya sale en Sinopsis
  const reviews = others(book.reviews);
  const quotes = others(book.quotes);
  const tabs = [['sinopsis', 'Sinopsis'], ['comunidad', `Comunidad · ${reviews.length}`], ['citas', `Citas · ${myQuotes.length + quotes.length}`]];

  return (
    <div className="card relative overflow-hidden">
      {/* Cabecera: la propia portada, ampliada y difuminada, da el color de fondo. Se recorta en la cabecera y se
          desvanece hacia abajo (máscara) para que no haya corte con el resto de la tarjeta. */}
      <PageTitle>{book.title}</PageTitle>
      <header className="relative overflow-hidden px-6 pt-20 pb-6 sm:pt-8 md:px-8">
        {cover
          ? <img src={cover} alt="" aria-hidden="true" className="absolute inset-0 size-full scale-125 object-cover opacity-40 blur-2xl [mask-image:linear-gradient(to_bottom,black_40%,transparent)]" />
          : <div aria-hidden="true" className="absolute inset-0 bg-nebula/20 [mask-image:linear-gradient(to_bottom,black_40%,transparent)]" />}
        {/* Botones redondos en la esquina; el título deja sitio para que no se monten */}
        <div className="absolute top-5 right-5 z-10 flex gap-2">{actions}</div>
        <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-end">
          <div className="w-40 shrink-0 md:w-48">
            <BookCover book={book} className="rounded-xl shadow-[0_12px_40px_rgb(0_0_0/0.55)] ring-1 ring-moon/30" />
          </div>
          <div className="min-w-0 text-center sm:pr-36 sm:text-left">
            {book.series && (
              <Link to={sagaLink(book)} className="block font-serif text-xl text-mist italic hover:text-moon">
                {book.series}{book.series_position && `, libro ${book.series_position}`}
              </Link>
            )}
            <h1 className="mt-1 font-serif text-5xl leading-none font-semibold tracking-normal normal-case md:text-6xl">{book.title}</h1>
            <Link to={`/authors/${book.author_id}`} className="mt-3 inline-block font-display text-xl tracking-widest text-aurora hover:text-moon">{book.author}</Link>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-5 px-6 pb-6 md:px-8 md:pb-8">

        <div className="flex flex-wrap items-center gap-3 text-sm text-mist">
          {badges}
          {book.genre && <span className="rounded-full bg-nebula/20 px-3 py-0.5 text-starlight ring-1 ring-nebula/50">{book.genre}</span>}
          {book.pages && <span>{book.pages} páginas</span>}
          {book.readers > 0 && (
            <span>
              {plural(book.readers, 'lector', 'lectores')}
              {book.rating !== null && <> · <Stars rating={Math.round(book.rating)} /> {book.rating.toLocaleString('es')}</>}
            </span>
          )}
        </div>

        <div>
          <div className="mb-5 flex gap-6 border-b border-line/60 text-sm">
            {tabs.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                onClick={() => setTab(value)}
                className={`-mb-px border-b-2 pb-2 transition ${tab === value ? 'border-moon text-starlight' : 'border-transparent text-mist hover:text-aurora'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {tab === 'sinopsis' && (
            <div className="flex flex-col gap-5">
              {book.synopsis
                ? <p className="hyphens-auto font-sans sm:text-justify text-base leading-7 whitespace-pre-line text-starlight/85">{book.synopsis}</p>
                : <p className="text-mist">Este libro aún no tiene sinopsis.</p>}
              {personal}
            </div>
          )}
          {tab === 'comunidad' && <Reviews book={book} reviews={reviews} />}
          {tab === 'citas' && (
            <div className="flex flex-col gap-6">
              {myQuotes.length > 0 && (
                <section>
                  <h3 className="mb-3 text-sm tracking-[0.15em] text-mist uppercase">Mis citas</h3>
                  <Quotes quotes={myQuotes} cover={book.cover} own />
                </section>
              )}
              <section>
                {myQuotes.length > 0 && <h3 className="mb-3 text-sm tracking-[0.15em] text-mist uppercase">De la comunidad</h3>}
                <Quotes quotes={quotes.slice(0, MAX_QUOTES)} cover={book.cover} />
                {quotes.length > MAX_QUOTES && (
                  <Link to={`/quotes?q=${encodeURIComponent(book.title)}`} className="mt-4 inline-block text-sm text-aurora hover:text-moon">
                    Ver las {quotes.length} citas →
                  </Link>
                )}
              </section>
            </div>
          )}
        </div>

        <SagaStrip book={book} />
      </div>
    </div>
  );
}

/** Las portadas de la saga en orden, con el libro actual marcado y el siguiente a mano */
function SagaStrip({ book }) {
  const { books: mine } = useLibrary();
  const { books: catalog } = useCatalog();
  if (!book.series) return null;
  const read = new Set(mine.filter((b) => b.status === 'completado').map((b) => b.id));
  const saga = groupSagas(catalog)[normalize(book.series)] ?? [];
  if (saga.length < 2) return null;
  const here = saga.findIndex((b) => b.id === book.id);
  const next = saga[here + 1];

  return (
    <section aria-labelledby="saga-title" className="border-t border-line/60 pt-5">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 id="saga-title" className="text-lg">En la saga</h2>
        <p className="text-sm text-mist">
          {here + 1} de {saga.length}
          {next && <> · {read.has(next.id) ? 'Siguiente:' : 'Sigue con'} <Link to={`/books/${next.id}`} className="text-aurora hover:text-moon">{next.title}</Link></>}
        </p>
        <Link to={sagaLink(book)} className="ml-auto text-sm text-mist hover:text-aurora">Ver saga →</Link>
      </div>
      <ol className="flex gap-3 overflow-x-auto pb-2">
        {saga.map((b) => (
          <li key={b.id} className="w-16 shrink-0 text-center">
            <Link
              to={`/books/${b.id}`}
              aria-current={b.id === book.id ? 'page' : undefined}
              title={b.title}
              className={`block rounded-md transition hover:-translate-y-0.5 ${b.id === book.id ? 'ring-2 ring-moon' : b === next ? 'ring-2 ring-aurora' : 'opacity-80 hover:opacity-100'}`}
            >
              <BookCover book={b} className="rounded-md" />
            </Link>
            <span className="mt-1 block font-display text-xs text-mist">
              {b.series_position ?? '·'}{read.has(b.id) && <span className="text-moon" aria-label="leído"> ✓</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
