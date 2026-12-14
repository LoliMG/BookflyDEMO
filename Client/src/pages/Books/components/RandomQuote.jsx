import { useState } from 'react';
import { Link } from 'react-router';
import { useLibrary } from '../../../contexts/LibraryContext';

/** Adorno del panel lateral: una cita guardada, elegida al azar cada vez que se abre la colección */
export function RandomQuote() {
  const { quotes } = useLibrary();
  const [seed] = useState(Math.random); // fija mientras la página está abierta: no cambia al filtrar
  const quote = quotes[Math.floor(seed * quotes.length)];
  if (!quote) return null;

  return (
    <figure className="px-3 pt-2 text-center">
      <span aria-hidden="true" className="text-moon">✦</span>
      <blockquote className="mt-2 line-clamp-6 font-quote text-sm leading-relaxed text-starlight/90">
        «{quote.text.trim()}»
      </blockquote>
      <figcaption className="mt-2 text-xs text-mist">
        — <Link to={`/books/${quote.book_id}`} className="hover:text-aurora hover:underline">{quote.book_title}</Link>
      </figcaption>
    </figure>
  );
}
