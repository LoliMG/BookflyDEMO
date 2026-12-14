import { coverUrl } from '../../helpers/api';

/** Portada del libro; si no tiene, una tapa con el título */
export function BookCover({ book, className = '' }) {
  const url = coverUrl(book.cover);
  const box = `aspect-[2/3] w-full rounded-lg object-cover ${className}`;
  if (url) return <img src={url} alt={`Portada de ${book.title}`} loading="lazy" className={box} />;
  return (
    <div className={`${box} flex items-center justify-center bg-gradient-to-br from-nebula/60 via-dusk-2 to-night p-4 text-center font-serif text-xl text-moon ring-1 ring-line`}>
      {book.title}
    </div>
  );
}
