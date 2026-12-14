/** «Página 120 de 480 · 25 %» con su barra. Nada si no hay página actual o el libro no tiene páginas. */
export function ReadingProgress({ book, className = '' }) {
  if (!book.current_page || !book.pages) return null;
  const percent = Math.round((book.current_page / book.pages) * 100);
  return (
    <div className={className}>
      <progress
        value={book.current_page}
        max={book.pages}
        aria-label={`Progreso de ${book.title}`}
        className="block h-1.5 w-full overflow-hidden rounded-full bg-line/60 [&::-moz-progress-bar]:bg-aurora [&::-webkit-progress-bar]:bg-line/60 [&::-webkit-progress-value]:bg-aurora"
      />
      <p className="mt-1 text-xs text-mist">Página {book.current_page} de {book.pages} · {percent} %</p>
    </div>
  );
}
