import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../helpers/api';
import { useAuth } from './AuthContext';

const LibraryContext = createContext(null);
const EMPTY = { books: [], wishlist: [], authors: [], quotes: [], labels: [] };

/**
 * La biblioteca de quien tiene la sesión: libros, lista de deseos, autores, citas y estanterías, cargados una vez y compartidos.
 * reload() los vuelve a pedir tras un cambio. Sin sesión queda vacía.
 */
export function LibraryProvider({ children }) {
  const { user } = useAuth();
  // Solo cambia al entrar, salir o reactivar: editar el perfil no debe recargar la biblioteca
  const owner = user && !user.deletes_at ? user.id : null;
  const [data, setData] = useState(EMPTY);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    try {
      const [all, authors, quotes, labels] = await Promise.all([api('/books'), api('/authors'), api('/quotes'), api('/labels')]);
      // La lista de deseos va aparte: books es solo su colección, que es lo que cuentan y enseñan las demás páginas
      const wished = (b) => b.status === 'deseado';
      setData({ books: all.filter((b) => !wished(b)), wishlist: all.filter(wished), authors, quotes, labels });
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    // Al entrar se carga su biblioteca; al salir se olvida la anterior (otra persona puede entrar en este navegador)
    /* eslint-disable react-hooks/set-state-in-effect */
    setData(EMPTY);
    setStatus('loading');
    if (owner) reload(); // una cuenta desactivada no puede leer su biblioteca
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [owner, reload]);

  return <LibraryContext.Provider value={{ ...data, status, error, reload }}>{children}</LibraryContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLibrary = () => useContext(LibraryContext);
