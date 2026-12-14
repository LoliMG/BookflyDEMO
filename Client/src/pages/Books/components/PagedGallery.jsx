import { useState } from 'react';
import { CoverGallery } from '../../../components/CoverGallery/CoverGallery';

// 48 se divide entre 2, 3, 4, 6 y 8: con casi cualquier número de columnas la última fila sale completa
const PAGE = 48;

/**
 * Galería de la colección que enseña los libros de 48 en 48, con un botón "Cargar más".
 * Quien la usa le pone una key que cambia con los filtros: así vuelve a empezar desde los primeros.
 */
export function PagedGallery({ books }) {
  const [shown, setShown] = useState(PAGE);
  const left = books.length - shown;

  return (
    <>
      <CoverGallery books={books.slice(0, shown)} />
      {left > 0 && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn-ghost">
            Cargar más
          </button>
          <p className="mt-2 text-xs text-mist">Ves {shown} de {books.length}</p>
        </div>
      )}
    </>
  );
}
