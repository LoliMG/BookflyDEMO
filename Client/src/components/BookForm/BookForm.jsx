import { useRef, useState } from 'react';
import { Modal } from '../UI/Modal/Modal';
import { useLibrary } from '../../contexts/LibraryContext';
import { STATUSES } from '../../data/statuses';
import { api } from '../../helpers/api';
import { normalize } from '../../helpers/text';
import { BookLookup } from './BookLookup';
import { ShelfPicker } from './ShelfPicker';

/**
 * Formulario para crear (sin `book`) o editar (con `book`) un libro, en una modal.
 * El navegador comprueba los campos `required`, y el servidor vuelve a validarlo todo.
 */
export function BookForm({ book, onClose, onSaved }) {
  const { books, authors, reload } = useLibrary();
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  // Si el libro se guarda pero falla la portada, el siguiente intento edita ese libro en vez de crear otro
  const [savedId, setSavedId] = useState(book?.id);
  const [authorName, setAuthorName] = useState(book?.author ?? '');
  const isNewAuthor = authorName.trim() && !authors.some((a) => normalize(a.name) === normalize(authorName.trim()));
  const formRef = useRef(null);
  // Portada elegida en el buscador: se descarga en el Server al guardar (si no subes tú una)
  const [coverLink, setCoverLink] = useState(null);
  const genres = [...new Set(books.map((b) => b.genre).filter(Boolean))].sort();

  /** Rellena el formulario con un resultado del buscador; los campos siguen siendo editables */
  const fill = (found) => {
    const fields = formRef.current.elements;
    fields.title.value = found.title;
    if (found.pages) fields.pages.value = found.pages;
    if (found.synopsis) fields.synopsis.value = found.synopsis;
    if (found.author) setAuthorName(found.author);
    setCoverLink(found.cover);
  };

  const submit = async (e) => {
    e.preventDefault(); // sin esto el navegador recargaría la página
    const form = new FormData(e.target);
    const cover = form.get('cover');
    form.delete('cover');
    setBusy(true);
    setError(null);
    try {
      // Varias casillas con el mismo nombre: fromEntries solo guardaría una, así que se leen aparte
      const labels = form.getAll('labels');
      form.delete('labels');
      const { author, ...body } = Object.fromEntries(form);
      body.labels = labels;
      // El autor se escribe a mano: si ya existe (sin mirar mayúsculas ni tildes) se usa ese; si no, se crea
      const name = author.trim();
      let found = authors.find((a) => normalize(a.name) === normalize(name));
      if (!found) {
        found = await api('/authors', { method: 'POST', body: { name } });
        await reload(); // así, si luego falla el libro, el siguiente intento no vuelve a crear el autor
      }
      body.author_id = found.id;
      let saved = await api(savedId ? `/books/${savedId}` : '/books', { method: savedId ? 'PUT' : 'POST', body });
      setSavedId(saved.id);
      if (cover?.size) {
        const upload = new FormData();
        upload.append('cover', cover);
        saved = await api(`/books/${saved.id}/cover`, { method: 'PUT', body: upload });
      } else if (coverLink) {
        saved = await api(`/books/${saved.id}/cover-url`, { method: 'PUT', body: { url: coverLink } });
      }
      await reload();
      onSaved?.(saved);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={book ? 'Editar libro' : 'Añadir libro'} onClose={onClose} size="max-w-2xl">
      <form ref={formRef} onSubmit={submit} className="grid gap-4 sm:grid-cols-6">
        {!book && <BookLookup onPick={fill} />}

        <label className="sm:col-span-6">
          <span className="label">Título *</span>
          <input name="title" required maxLength={200} defaultValue={book?.title} className="field" autoFocus={Boolean(book)} />
        </label>

        <label className="sm:col-span-3">
          <span className="label">Autor *</span>
          <input name="author" list="authors" required maxLength={100} value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="field" placeholder="Escribe o elige…" />
          <datalist id="authors">{authors.map((a) => <option key={a.id} value={a.name} />)}</datalist>
          {/* Avisa antes de guardar, para no crear un duplicado por una errata */}
          {isNewAuthor && <span className="mt-1 block text-xs text-aurora">✦ Autor nuevo: se añadirá al guardar</span>}
        </label>

        <label className="sm:col-span-3">
          <span className="label">Género</span>
          <input name="genre" list="genres" maxLength={40} defaultValue={book?.genre ?? ''} className="field" placeholder="Romantasy, Terror…" />
          <datalist id="genres">{genres.map((g) => <option key={g} value={g} />)}</datalist>
        </label>

        <label className="sm:col-span-2">
          <span className="label">Estado *</span>
          <select name="status" required defaultValue={book?.status ?? 'pendiente'} className="field">
            {Object.entries(STATUSES).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>

        <label className="sm:col-span-2">
          <span className="label">Valoración</span>
          <select name="rating" defaultValue={book?.rating ?? ''} className="field">
            <option value="">Sin valorar</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}
          </select>
        </label>

        <label className="sm:col-span-2">
          <span className="label">Páginas</span>
          <input name="pages" type="number" min={1} max={65535} defaultValue={book?.pages ?? ''} className="field" />
        </label>

        <label className="sm:col-span-3">
          <span className="label">Empezado <span className="font-normal opacity-70">(opcional)</span></span>
          <input name="started_at" type="date" defaultValue={book?.started_at ?? ''} className="field" />
        </label>

        <label className="sm:col-span-3">
          <span className="label">Terminado <span className="font-normal opacity-70">(opcional)</span></span>
          <input name="finished_at" type="date" defaultValue={book?.finished_at ?? ''} className="field" />
        </label>

        <label className="sm:col-span-4">
          <span className="label">Saga</span>
          <input name="series" maxLength={150} defaultValue={book?.series ?? ''} className="field" />
        </label>

        <label className="sm:col-span-2">
          <span className="label">Nº en la saga</span>
          <input name="series_position" type="number" min={1} max={255} defaultValue={book?.series_position ?? ''} className="field" />
        </label>

        <ShelfPicker initial={book?.labels ?? []} />

        {coverLink && (
          <div className="flex items-center gap-3 sm:col-span-6">
            <img src={coverLink} alt="Portada encontrada" className="h-24 w-16 rounded object-cover ring-1 ring-moon/40" />
            <p className="flex-1 text-sm text-mist">Se guardará esta portada. Si subes otra abajo, se usará la tuya.</p>
            <button type="button" onClick={() => setCoverLink(null)} className="btn-ghost text-sm">Quitar</button>
          </div>
        )}

        <label className="sm:col-span-6">
          <span className="label">Portada {book?.cover && '(déjala vacía para mantener la actual)'}</span>
          <input
            name="cover"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="field file:mr-3 file:rounded-md file:border-0 file:bg-nebula file:px-3 file:py-1 file:text-white"
          />
        </label>

        <label className="sm:col-span-6">
          <span className="label">Sinopsis</span>
          <textarea name="synopsis" rows={3} maxLength={5000} defaultValue={book?.synopsis ?? ''} className="field" />
        </label>

        <label className="sm:col-span-3">
          <span className="label">Notas <span className="font-normal opacity-70">(solo tú)</span></span>
          <textarea name="comment" rows={3} maxLength={5000} defaultValue={book?.comment ?? ''} className="field" />
        </label>

        <label className="sm:col-span-3">
          <span className="label">Mi opinión <span className="font-normal opacity-70">(pública)</span></span>
          <textarea name="review" rows={3} maxLength={5000} defaultValue={book?.review ?? ''} className="field" />
        </label>

        {error && <p role="alert" className="text-rose sm:col-span-6">{error}</p>}

        <div className="flex justify-end gap-3 sm:col-span-6">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={busy}>{book ? 'Guardar cambios' : 'Añadir libro'}</button>
        </div>
      </form>
    </Modal>
  );
}
