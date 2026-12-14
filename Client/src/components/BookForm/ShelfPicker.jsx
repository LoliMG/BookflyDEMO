import { useState } from 'react';
import { useLibrary } from '../../contexts/LibraryContext';
import { api } from '../../helpers/api';

/** Clases de una pastilla: dorada si está marcada */
const chip = (active) => `rounded-full px-3 py-1 text-sm transition ring-1 ${
  active ? 'bg-moon text-night ring-moon font-semibold' : 'bg-dusk-2 text-mist ring-line/60 hover:text-aurora'
}`;

/**
 * Pastillas para marcar las estanterías de un libro, y un campo para crear una nueva.
 * Las marcadas se envían con el formulario como varios campos "labels".
 */
export function ShelfPicker({ initial }) {
  const { labels, reload } = useLibrary();
  const [selected, setSelected] = useState(() => initial);
  const [name, setName] = useState('');
  const [error, setError] = useState(null);

  const toggle = (id) => setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const create = async () => {
    if (!name.trim()) return;
    try {
      const label = await api('/labels', { method: 'POST', body: { name } });
      await reload();
      setSelected((list) => [...list, label.id]);
      setName('');
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <fieldset className="sm:col-span-6">
      <legend className="label">Estanterías</legend>
      <div className="flex flex-wrap items-center gap-1.5">
        {labels.map((o) => (
          <label key={o.id} className={`${chip(selected.includes(o.id))} cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-aurora`}>
            <input type="checkbox" name="labels" value={o.id} checked={selected.includes(o.id)} onChange={() => toggle(o.id)} className="sr-only" />
            {o.name}
          </label>
        ))}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          // Enter crea la etiqueta en vez de enviar el formulario del libro
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); create(); } }}
          maxLength={60}
          placeholder="Nueva estantería…"
          aria-label="Nombre de la nueva estantería"
          className="field w-44 py-1 text-sm"
        />
        <button type="button" onClick={create} className="btn-ghost px-3 py-1 text-sm">+ Añadir</button>
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-rose">{error}</p>}
    </fieldset>
  );
}
