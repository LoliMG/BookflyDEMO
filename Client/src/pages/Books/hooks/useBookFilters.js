import { useMemo, useState } from 'react';
import { normalize } from '../../../helpers/text';

export const SORTS = {
  title: { label: 'Título (A-Z)', compare: (a, b) => a.title.localeCompare(b.title) },
  rating: { label: 'Mejor valorados', compare: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || a.title.localeCompare(b.title) },
  recent: { label: 'Añadidos recientemente', compare: (a, b) => b.id - a.id },
};

/**
 * Búsqueda, filtros y orden de la lista de libros. Todos se combinan entre sí.
 */
export function useBookFilters(books) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('todos');
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState('title');
  const [shelf, setShelf] = useState(null); // id de estantería o null = todas

  const visible = useMemo(() => {
    const words = normalize(search.trim());
    return books
      .filter((b) => status === 'todos' || b.status === status)
      .filter((b) => !genre || b.genre === genre)
      .filter((b) => !shelf || b.labels.includes(shelf))
      .filter((b) => !words || normalize(`${b.title} ${b.author} ${b.series ?? ''}`).includes(words))
      .sort(SORTS[sort].compare); // filter ya devuelve un array nuevo: sort no toca el original
  }, [books, search, status, genre, sort, shelf]);

  const active = [status !== 'todos', genre, shelf].filter(Boolean).length;
  const clear = () => {
    setStatus('todos');
    setGenre('');
    setShelf(null);
  };

  return {
    visible, active, clear, search, setSearch, status, setStatus, genre, setGenre, sort, setSort,
    shelf, setShelf,
  };
}
