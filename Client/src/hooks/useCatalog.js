import { useEffect, useState } from 'react';
import { api } from '../helpers/api';

/** El catálogo común (público): todos los libros con su valoración media */
export function useCatalog() {
  const [catalog, setCatalog] = useState({ books: [], status: 'loading', error: null });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    api('/catalog')
      // shortcut: las estrellas son enteras, la media se redondea; con las medias estrellas (mejora 7) se pinta tal cual
      .then((books) => setCatalog({ books: books.map((b) => ({ ...b, rating: Math.round(b.rating) })), status: 'ready', error: null }))
      .catch((err) => setCatalog({ books: [], status: 'error', error: err.message }));
  }, [version]);
  return { ...catalog, reload: () => setVersion((v) => v + 1) };
}
