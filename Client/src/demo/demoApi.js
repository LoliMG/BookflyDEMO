import snapshot from './snapshot.json';
import { normalize } from '../helpers/text';
import { DEMO_NOTICE } from '../helpers/api';

export const READ_ONLY = 'Demo de solo lectura: puedes probarlo todo, pero los cambios no se guardan.';
// Escrituras que la web hace sola (sin que la persona pulse nada): se aceptan en silencio
const SILENT = ['/account/new-books/seen'];

// Las fechas se movieron al día de hoy: la demo parece igual de reciente la abras cuando la abras
const shift = Date.now() - new Date(snapshot._takenAt).getTime();
const DATE = /^\d{4}-\d{2}-\d{2}(T[\d:.]+Z)?$/;
const moved = (value) => {
  if (typeof value === 'string' && DATE.test(value)) {
    const date = new Date(new Date(value).getTime() + shift).toISOString();
    return value.length === 10 ? date.slice(0, 10) : date;
  }
  if (Array.isArray(value)) return value.map(moved);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, moved(v)]));
  return value;
};

/**
 * Hace de API en la demo: responde lo que vio la lectora de ejemplo (snapshot.json) y no guarda nada.
 * Un cambio lanza un error con el aviso (cada pantalla lo enseña donde enseña sus errores) y salta el aviso general.
 */
export async function demoApi(path, { method = 'GET' } = {}) {
  await new Promise((r) => setTimeout(r, 80)); // un poco de espera, como con un servidor de verdad
  if (method !== 'GET') {
    if (SILENT.includes(path)) return null;
    window.dispatchEvent(new CustomEvent(DEMO_NOTICE, { detail: READ_ONLY }));
    throw Object.assign(new Error(READ_ONLY), { status: 403 });
  }
  if (path in snapshot) return moved(snapshot[path]);
  const search = path.match(/^\/users\?q=(.*)$/);
  if (search) {
    const q = normalize(decodeURIComponent(search[1]));
    return snapshot['/users?q='].filter((u) => normalize(`${u.username} ${u.display_name}`).includes(q));
  }
  throw Object.assign(new Error('Esta página no forma parte de la demo.'), { status: 404 });
}
