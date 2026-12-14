import { useState } from 'react';
import { Modal } from '../../../components/UI/Modal/Modal';
import { useLibrary } from '../../../contexts/LibraryContext';
import { api } from '../../../helpers/api';

/** Crear (sin `quote`) o editar (con `quote`) una cita */
export function QuoteForm({ quote, onClose }) {
  const { books, reload } = useLibrary();
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const form = new FormData(e.target);
      const body = { ...Object.fromEntries(form), is_public: form.has('is_public') };
      await api(quote ? `/quotes/${quote.id}` : '/quotes', { method: quote ? 'PUT' : 'POST', body });
      await reload();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={quote ? 'Editar cita' : 'Guardar una cita'} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <label>
          <span className="label">Cita *</span>
          <textarea name="text" required rows={4} maxLength={2000} defaultValue={quote?.text} className="field" autoFocus />
        </label>
        <label>
          <span className="label">Libro *</span>
          <select name="book_id" required defaultValue={quote?.book_id ?? ''} className="field">
            <option value="" disabled>Elige un libro…</option>
            {books.map((b) => <option key={b.id} value={b.id}>{b.title} — {b.author}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Página o capítulo <span className="font-normal opacity-70">(opcional)</span></span>
          <input name="location" maxLength={40} defaultValue={quote?.location ?? ''} className="field" placeholder="p. 132, cap. 7…" />
        </label>
        {!quote?.source_id && <label className="flex items-center gap-3">
          <input type="checkbox" name="is_public" defaultChecked={quote?.is_public} className="size-4 accent-moon" />
          <span>Compartirla con la comunidad <span className="block text-xs text-mist">Saldrá en Citas, en la ficha del libro y en tu perfil.</span></span>
        </label>}
        {error && <p role="alert" className="text-rose">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={busy}>Guardar</button>
        </div>
      </form>
    </Modal>
  );
}
