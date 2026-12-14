import { Modal } from '../UI/Modal/Modal';
import { useLibrary } from '../../contexts/LibraryContext';
import { STATUSES } from '../../data/statuses';
import { api } from '../../helpers/api';
import { useSubmit } from '../../hooks/useSubmit';
import { ShelfPicker } from './ShelfPicker';

// Datos del catálogo: el servidor los ignora si no eres Admin, pero la validación los pide, así que van tal cual
const CATALOG = ['title', 'author_id', 'genre', 'pages', 'series', 'series_position', 'synopsis'];

/** Lo tuyo de un libro (estado, valoración, fechas, estanterías, notas y opinión). Los datos del libro los corrige Admin. */
export function LibraryEntryForm({ book, onClose }) {
  const { reload } = useLibrary();
  const save = useSubmit();

  const submit = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const labels = form.getAll('labels');
    form.delete('labels');
    const body = { ...Object.fromEntries(CATALOG.map((k) => [k, book[k]])), ...Object.fromEntries(form), labels };
    save.run(async () => {
      await api(`/books/${book.id}`, { method: 'PUT', body });
      await reload();
      onClose();
    });
  };

  return (
    <Modal title={book.title} onClose={onClose} size="max-w-2xl">
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-6">
        <label className="sm:col-span-3">
          <span className="label">Estado</span>
          <select name="status" defaultValue={book.status} className="field">
            {Object.entries(STATUSES).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="sm:col-span-3">
          <span className="label">Valoración</span>
          <select name="rating" defaultValue={book.rating ?? ''} className="field">
            <option value="">Sin valorar</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}
          </select>
        </label>
        <label className="sm:col-span-3">
          <span className="label">Empezado <span className="font-normal opacity-70">(opcional)</span></span>
          <input name="started_at" type="date" defaultValue={book.started_at ?? ''} className="field" />
        </label>
        <label className="sm:col-span-3">
          <span className="label">Terminado <span className="font-normal opacity-70">(opcional)</span></span>
          <input name="finished_at" type="date" defaultValue={book.finished_at ?? ''} className="field" />
        </label>
        <label className="sm:col-span-3">
          <span className="label">Voy por la página <span className="font-normal opacity-70">(opcional{book.pages ? `, de ${book.pages}` : ''})</span></span>
          <input name="current_page" type="number" min={0} max={book.pages ?? 65535} defaultValue={book.current_page ?? ''} className="field" />
        </label>
        <ShelfPicker initial={book.labels} />
        <label className="sm:col-span-3">
          <span className="label">Notas <span className="font-normal opacity-70">(solo tú)</span></span>
          <textarea name="comment" rows={4} maxLength={5000} defaultValue={book.comment ?? ''} className="field" />
        </label>
        <label className="sm:col-span-3">
          <span className="label">Mi opinión <span className="font-normal opacity-70">(pública)</span></span>
          <textarea name="review" rows={4} maxLength={5000} defaultValue={book.review ?? ''} className="field" />
        </label>
        <p className="text-xs text-mist sm:col-span-6">¿Algún dato del libro está mal (título, autor, sinopsis, portada)? Avisa a Admin desde el foro o con una solicitud.</p>
        {save.error && <p role="alert" className="text-rose sm:col-span-6">{save.error}</p>}
        <div className="flex justify-end gap-3 sm:col-span-6">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={save.busy}>Guardar</button>
        </div>
      </form>
    </Modal>
  );
}
