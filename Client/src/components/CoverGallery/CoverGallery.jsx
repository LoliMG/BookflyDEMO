import { CoverTile } from '../CoverTile/CoverTile';

/** Muro de portadas sin marcos, todas del mismo tamaño */
export function CoverGallery({ books }) {
  return (
    // Cada casilla guarda la proporción de un libro (2:3) para que la portada no se recorte al estirarse la columna
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
      {books.map((book) => (
        <li key={book.id} className="aspect-[2/3]">
          <CoverTile book={book} className="h-full" />
        </li>
      ))}
    </ul>
  );
}
