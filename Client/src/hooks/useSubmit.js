import { useState } from 'react';

/**
 * Estado de un formulario que llama a la API: busy mientras espera, error si falla, done con el resultado.
 * run(fn) ejecuta fn y devuelve su resultado (o undefined si falló).
 */
export function useSubmit() {
  const [state, setState] = useState({ busy: false, error: null, done: null });
  const run = async (fn) => {
    setState({ busy: true, error: null, done: null });
    try {
      const done = await fn();
      setState({ busy: false, error: null, done: done ?? true });
      return done;
    } catch (err) {
      setState({ busy: false, error: err.message, done: null });
    }
  };
  return { ...state, run };
}
