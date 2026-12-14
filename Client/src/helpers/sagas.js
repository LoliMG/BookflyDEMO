import { normalize } from './text';

/**
 * Agrupa los libros por saga (sin distinguir tildes ni mayúsculas) y ordena cada saga por su número.
 * Los libros sin número van al final. Devuelve { 'nombre normalizado': [libros en orden] }.
 */
export const groupSagas = (books) =>
  Object.fromEntries(
    Object.entries(Object.groupBy(books.filter((b) => b.series), (b) => normalize(b.series)))
      .map(([key, list]) => [key, list.toSorted((a, b) => (a.series_position ?? Infinity) - (b.series_position ?? Infinity))]),
  );

/** Enlace a la saga dentro de la página del autor (#saga-…): la ficha del libro lleva ahí */
export const sagaId = (series) => `saga-${normalize(series)}`;
export const sagaLink = (book) => `/authors/${book.author_id}#${encodeURIComponent(sagaId(book.series))}`;
