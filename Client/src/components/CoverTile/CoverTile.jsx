import { Link } from 'react-router';
import { BookCover } from '../BookCover/BookCover';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import { Stars } from '../UI/Stars/Stars';

/**
 * Portada sola que enlaza al libro. Al pasar el ratón (o con el foco del teclado) sube un velo con los datos.
 * En pantallas táctiles, sin ratón, los datos se ven siempre.
 */
export function CoverTile({ book, className = '', ...linkProps }) {
  return (
    <Link
      to={`/books/${book.id}`}
      aria-label={`${book.title}, de ${book.author}`}
      className={`group relative block overflow-hidden rounded-xl ring-1 ring-line/60 transition duration-300 hover:ring-aurora/70 hover:shadow-[0_0_30px_rgb(159_230_255/0.3)] focus-visible:ring-aurora ${className}`}
      {...linkProps}
    >
      <BookCover book={book} className="h-full rounded-none transition duration-500 group-hover:scale-105" />
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col justify-end gap-1 bg-gradient-to-t from-night via-night/80 to-transparent p-3 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100"
      >
        {/* Arriba a la derecha, sobre fondo oscuro: no quita sitio a los datos y se lee sobre cualquier portada */}
        {book.status && <span className="absolute top-2 right-2 rounded-full bg-night/85"><StatusBadge status={book.status} className="block" /></span>}
        <p className="font-serif text-lg leading-tight font-semibold text-starlight">{book.title}</p>
        <p className="text-xs text-mist">{book.author}</p>
        {book.series && <p className="font-serif text-xs text-aurora italic">{book.series}{book.series_position && ` · ${book.series_position}`}</p>}
        <div className="flex items-center justify-between gap-2 text-xs">
          <Stars rating={book.rating} />
          {book.genre && <span className="truncate tracking-wide text-nebula uppercase">{book.genre}</span>}
        </div>
      </div>
    </Link>
  );
}
