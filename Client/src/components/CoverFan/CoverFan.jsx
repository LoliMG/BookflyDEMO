import { BookCover } from '../BookCover/BookCover';

const ANGLES = [-12, 0, 12];

/**
 * Hasta 3 portadas en abanico, como cartas en la mano. Se abren más al pasar el ratón por el
 * elemento padre que tenga la clase `group`.
 */
export function CoverFan({ books, className = '' }) {
  const fan = books.slice(0, 3);
  // Con 1 o 2 libros se usan los ángulos centrales para que el abanico quede equilibrado
  const angles = fan.length === 3 ? ANGLES : fan.length === 2 ? [-7, 7] : [0];
  return (
    <div aria-hidden="true" className={`relative h-32 w-28 ${className}`}>
      {fan.map((book, i) => (
        <div
          key={book.id}
          className="absolute inset-x-3 bottom-0 origin-bottom transition duration-500 ease-out group-hover:[rotate:calc(var(--a)*1.6)] group-hover:-translate-y-1"
          style={{ '--a': `${angles[i]}deg`, rotate: `${angles[i]}deg`, zIndex: angles[i] === 0 ? 2 : 1 }}
        >
          <BookCover book={book} className="shadow-lg shadow-night ring-1 ring-line" />
        </div>
      ))}
    </div>
  );
}
