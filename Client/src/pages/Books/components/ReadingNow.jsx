import { Link } from 'react-router';
import { BookCover } from '../../../components/BookCover/BookCover';
import { ReadingProgress } from '../../../components/UI/ReadingProgress/ReadingProgress';

/** Franja "Leyendo ahora" del inicio: los libros en curso */
export function ReadingNow({ books }) {
  if (books.length === 0) return null;
  return (
    <section aria-labelledby="leyendo-ahora" className="mb-8">
      <h2 id="leyendo-ahora" className="mb-3 text-xl">Leyendo ahora</h2>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {books.map((book) => (
          <li key={book.id}>
            <Link to={`/books/${book.id}`} className="group card flex items-center gap-4 p-4 pt-5 hover:border-aurora/60">
              {/* El ancho va en una caja: BookCover lleva w-full, que pisaría un w-16 puesto en él */}
              <div className="w-16 shrink-0">
                <BookCover book={book} className="rounded-md shadow-lg" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-xl font-semibold text-starlight group-hover:text-moon">{book.title}</p>
                <p className="text-sm text-mist">{book.author}</p>
                <ReadingProgress book={book} className="mt-2" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
