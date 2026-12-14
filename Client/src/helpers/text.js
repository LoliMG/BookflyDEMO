/** Minúsculas y sin tildes, para buscar "Fantasia" y encontrar "Fantasía" */
export const normalize = (text = '') => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** "1 libro" / "3 libros" */
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** "2026-02-01" → "1 feb 2026" (se lee como fecha local para que no cambie de día) */
export const formatDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

/** Media de valoración de los libros que la tienen (0 si ninguno está valorado) */
export const averageRating = (books) => {
  const rated = books.filter((b) => b.rating);
  return rated.length ? rated.reduce((sum, b) => sum + b.rating, 0) / rated.length : 0;
};

/** 4.25 → "4,3" */
export const formatRating = (n) => n.toFixed(1).replace('.', ',');

/** El texto sin marcas, para vistas previas de una línea (la bandeja de mensajes): quita las marcas de RichText */
export const plainText = (text) => text.replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, '$1').replace(/\|\|(.+?)\|\|/g, '[spoiler]').replace(/\*\*|__|\*/g, '').replace(/^>\s?/gm, '');
