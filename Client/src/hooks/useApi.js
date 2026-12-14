import { useCallback, useEffect, useState } from 'react';
import { api } from '../helpers/api';

/**
 * Pide `path` a la API al montar y cada vez que cambia `path` o `refresh`. Con path null no pide nada.
 * Devuelve { data, error, loading, reload, setData }.
 */
export function useApi(path, refresh) {
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(path) });

  const reload = useCallback(async () => {
    if (!path) return;
    try {
      const data = await api(path);
      setState({ data, error: null, loading: false });
    } catch (err) {
      setState((s) => ({ ...s, error: err.message, loading: false }));
    }
  }, [path]);

  useEffect(() => {
    reload();
  }, [reload, refresh]);

  // Al cambiar de ruta (otra pestaña, otra persona) no se enseñan los datos de la anterior mientras carga
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setState({ data: null, error: null, loading: Boolean(path) });
  }

  const setData = useCallback((fn) => setState((s) => ({ ...s, data: typeof fn === 'function' ? fn(s.data) : fn })), []);
  return { ...state, reload, setData };
}
