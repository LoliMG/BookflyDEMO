import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Loaded, Loader } from '../../components/UI/Loader/Loader';
import { Modal } from '../../components/UI/Modal/Modal';
import { Avatar } from '../../components/Avatar/Avatar';
import { BookCover } from '../../components/BookCover/BookCover';
import { useAuth } from '../../contexts/AuthContext';
import { useLibrary } from '../../contexts/LibraryContext';
import { api } from '../../helpers/api';
import { useApi } from '../../hooks/useApi';
import { useCatalog } from '../../hooks/useCatalog';
import { useSubmit } from '../../hooks/useSubmit';
import { RichText } from '../../components/RichText/RichText';
import { BookLookup } from '../../components/BookForm/BookLookup';
import { EmptySky } from '../../components/UI/EmptySky/EmptySky';

const day = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

function Empty({ children }) {
  return <EmptySky>{children}</EmptySky>;
}

export function AdminSummary() {
  const summary = useApi('/admin/summary');
  const TILES = [
    ['requests', 'Solicitudes pendientes', '/admin/requests'],
    ['reports', 'Denuncias pendientes', '/admin/reports'],
    ['users', 'Lectores activos', '/admin/users'],
    ['new_users', 'Nuevos esta semana', '/admin/users'],
    ['books', 'Libros en el catálogo', '/admin/catalog'],
  ];
  return (
    <>
      <PageHeader title="Resumen" />
      <Loaded result={summary}>
        {(data) => (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {TILES.map(([key, label, to]) => (
              <Link key={key} to={to} className={`card p-5 transition hover:ring-1 hover:ring-rose/60 ${data[key] > 0 && to !== '/admin/users' && to !== '/admin/catalog' ? 'border-rose/60' : ''}`}>
                <p className="font-display text-4xl text-moon">{data[key]}</p>
                <p className="mt-1 text-sm text-mist">{label}</p>
              </Link>
            ))}
          </div>
        )}
      </Loaded>
    </>
  );
}

/** Campos de la ficha del catálogo, rellenos con lo que haya (de una solicitud o de un libro) */
function CatalogFields({ book }) {
  return (
    <>
      <label className="sm:col-span-6"><span className="label">Título *</span><input name="title" required maxLength={200} defaultValue={book.title} className="field" /></label>
      <label className="sm:col-span-3"><span className="label">Autor *</span><input name="author" required maxLength={100} defaultValue={book.author} className="field" /></label>
      <label className="sm:col-span-3"><span className="label">Género</span><input name="genre" maxLength={40} defaultValue={book.genre ?? ''} className="field" /></label>
      <label className="sm:col-span-2"><span className="label">Páginas</span><input name="pages" type="number" min={1} max={65535} defaultValue={book.pages ?? ''} className="field" /></label>
      <label className="sm:col-span-3"><span className="label">Saga</span><input name="series" maxLength={150} defaultValue={book.series ?? ''} className="field" /></label>
      <label className="sm:col-span-1"><span className="label">Nº</span><input name="series_position" type="number" min={1} max={255} defaultValue={book.series_position ?? ''} className="field" /></label>
      <label className="sm:col-span-6"><span className="label">Sinopsis</span><textarea name="synopsis" rows={5} maxLength={5000} defaultValue={book.synopsis ?? ''} className="field" /></label>
    </>
  );
}

const coverField = (hasCover) => (
  <label className="sm:col-span-6">
    <span className="label">Portada {hasCover ? '(ya tiene una; elige otra solo para cambiarla)' : ''}</span>
    <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" className="field" />
  </label>
);

/** Sube la portada elegida (si hay) a la ruta indicada */
const uploadCoverTo = async (url, cover) => {
  if (!cover?.size) return;
  const upload = new FormData();
  upload.append('cover', cover);
  await api(url, { method: 'PUT', body: upload });
};

/** Corregir la ficha de cualquier libro del catálogo, lo tengas o no en tu biblioteca */
function CatalogEditForm({ book, onDone, onClose }) {
  const save = useSubmit();
  const { reload } = useLibrary();
  const submit = (e) => {
    e.preventDefault();
    const { cover, ...body } = Object.fromEntries(new FormData(e.currentTarget));
    save.run(async () => {
      await api(`/admin/books/${book.id}`, { method: 'PUT', body });
      await uploadCoverTo(`/admin/books/${book.id}/cover`, cover);
      await reload();
      onDone();
      onClose();
    });
  };
  return (
    <Modal title="Editar ficha del catálogo" onClose={onClose} size="max-w-2xl">
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-6">
        <CatalogFields book={book} />
        {coverField(book.cover)}
        {save.error && <p role="alert" className="text-rose sm:col-span-6">{save.error}</p>}
        <div className="flex justify-end gap-3 sm:col-span-6">
          <Link to={`/books/${book.id}`} className="btn-ghost mr-auto">Ver ficha</Link>
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={save.busy}>Guardar</button>
        </div>
      </form>
    </Modal>
  );
}

/** Libro nuevo solo para el catálogo (no entra en tu colección). El buscador de internet rellena los datos y la portada. */
function AddToCatalogForm({ onDone, onClose }) {
  const save = useSubmit();
  const formRef = useRef(null);
  // Si el libro se guarda pero falla la portada, el siguiente intento corrige ese libro en vez de crear otro
  const [savedId, setSavedId] = useState(null);
  const [coverLink, setCoverLink] = useState(null);
  const fill = (found) => {
    const fields = formRef.current.elements;
    fields.title.value = found.title;
    if (found.author) fields.author.value = found.author;
    if (found.pages) fields.pages.value = found.pages;
    if (found.synopsis) fields.synopsis.value = found.synopsis;
    setCoverLink(found.cover);
  };
  const submit = (e) => {
    e.preventDefault();
    const { cover, ...body } = Object.fromEntries(new FormData(e.currentTarget));
    save.run(async () => {
      let id = savedId;
      if (id) await api(`/admin/books/${id}`, { method: 'PUT', body });
      else {
        id = (await api('/admin/books', { method: 'POST', body })).id;
        setSavedId(id);
      }
      if (cover?.size) await uploadCoverTo(`/admin/books/${id}/cover`, cover);
      else if (coverLink) await api(`/admin/books/${id}/cover-url`, { method: 'PUT', body: { url: coverLink } });
      onDone();
      onClose();
    });
  };
  return (
    <Modal title="Añadir al catálogo" onClose={onClose} size="max-w-2xl">
      <form ref={formRef} onSubmit={submit} className="grid gap-4 sm:grid-cols-6">
        <BookLookup onPick={fill} />
        <CatalogFields book={{}} />
        {coverField(false)}
        {coverLink && <p className="text-xs text-mist sm:col-span-6">Se usará la portada del buscador si no subes otra.</p>}
        {save.error && <p role="alert" className="text-rose sm:col-span-6">{save.error}</p>}
        <div className="flex justify-end gap-3 sm:col-span-6">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={save.busy}>Añadir al catálogo</button>
        </div>
      </form>
    </Modal>
  );
}

/** Aprobar abre el formulario con los datos de la solicitud (o del borrador) para completarlos antes de que entren en el catálogo */
function ApproveForm({ request, onDone, onClose }) {
  const save = useSubmit();
  const { reload } = useLibrary();
  const isDraft = ['borrador', 'aceptada'].includes(request.status); // en edición: se guarda sin publicar y lleva portada
  const submit = (e) => {
    e.preventDefault();
    const publish = e.nativeEvent.submitter?.value !== 'save'; // "Guardar" deja el borrador sin publicar
    const { cover, ...body } = Object.fromEntries(new FormData(e.currentTarget));
    save.run(async () => {
      if (isDraft) {
        await api(`/admin/requests/${request.id}`, { method: 'PUT', body });
        // La portada va al borrador: al publicarlo, el libro sale con ella
        await uploadCoverTo(`/admin/requests/${request.id}/cover`, cover);
      }
      if (publish) {
        await api(`/admin/requests/${request.id}/approve`, { method: 'POST', body });
        await reload();
      }
      onDone();
      onClose();
    });
  };
  return (
    <Modal title={{ borrador: 'Borrador', aceptada: 'Preparar la ficha' }[request.status] ?? 'Aprobar y añadir al catálogo'} onClose={onClose} size="max-w-2xl">
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-6">
        <CatalogFields book={request} />
        {isDraft ? coverField(request.cover) : (
          <p className="text-xs text-mist sm:col-span-6">La portada se añade después, desde la ficha del libro (ya estará en tu colección y en la de quien lo pidió).</p>
        )}
        {save.error && <p role="alert" className="text-rose sm:col-span-6">{save.error}</p>}
        <div className="flex justify-end gap-3 sm:col-span-6">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          {isDraft && <button type="submit" value="save" className="btn-ghost" disabled={save.busy}>Guardar</button>}
          <button type="submit" className="btn-primary" disabled={save.busy}>{isDraft ? 'Publicar' : 'Aprobar'}</button>
        </div>
      </form>
    </Modal>
  );
}

function RejectForm({ request, onDone, onClose }) {
  const save = useSubmit();
  const submit = (e) => {
    e.preventDefault();
    const reason = new FormData(e.currentTarget).get('reason');
    save.run(async () => {
      await api(`/admin/requests/${request.id}/reject`, { method: 'POST', body: { reason } });
      onDone();
      onClose();
    });
  };
  return (
    <Modal title={`${request.status === 'borrador' ? 'Descartar' : 'Rechazar'} «${request.title}»`} onClose={onClose} size="max-w-md">
      <form onSubmit={submit} className="space-y-4">
        <label className="block"><span className="label">{request.status === 'borrador' ? 'Motivo (solo queda anotado)' : 'Motivo (le llegará por correo)'}</span>
          <textarea name="reason" required maxLength={300} rows={3} className="field" placeholder="Ya está en el catálogo como…, no es un libro…" autoFocus />
        </label>
        {save.error && <p role="alert" className="text-rose">{save.error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-danger" disabled={save.busy}>Rechazar</button>
        </div>
      </form>
    </Modal>
  );
}

const REQUEST_TABS = [
  ['pendiente', 'Nuevas', 'Peticiones de lectores sin revisar. Acéptalas para preparar su ficha, o recházalas.'],
  ['edicion', 'En edición', 'Aceptadas y tus borradores: completa la ficha y la portada, y publícalas cuando estén listas.'],
  ['aprobada', 'Publicadas', 'Ya están en el catálogo y en la biblioteca de quien las pidió.'],
  ['rechazada', 'Rechazadas', 'Peticiones que no se añadieron, con su motivo.'],
];
// Lo que le falta a una ficha en edición para estar completa
const missing = (r) => [!r.cover && 'portada', !r.synopsis && 'sinopsis', !r.pages && 'páginas', !r.genre && 'género'].filter(Boolean);

export function AdminRequests() {
  const [status, setStatus] = useState('pendiente');
  const requests = useApi(`/admin/requests?status=${status}`);
  const counts = useApi('/admin/requests/counts');
  const [modal, setModal] = useState(null); // { kind: 'approve' | 'reject', request }
  const [error, setError] = useState(null);
  const reload = () => { requests.reload(); counts.reload(); };
  const accept = async (r) => {
    setError(null);
    try {
      await api(`/admin/requests/${r.id}/accept`, { method: 'POST' });
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Solicitudes" />
      <div role="tablist" aria-label="Estado" className="mb-3 flex flex-wrap gap-2">
        {REQUEST_TABS.map(([s, label]) => (
          <button key={s} type="button" role="tab" aria-selected={status === s} onClick={() => setStatus(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${status === s ? 'bg-rose/15 text-rose' : 'text-mist hover:text-rose'}`}>
            {label}{counts.data?.[s] > 0 && <span className="ml-1.5 rounded-full bg-dusk-2 px-2 py-0.5 text-xs text-starlight">{counts.data[s]}</span>}
          </button>
        ))}
      </div>
      <p className="mb-6 text-sm text-mist">{REQUEST_TABS.find(([s]) => s === status)[2]}</p>
      {error && <p role="alert" className="mb-4 text-rose">{error}</p>}
      <Loaded result={requests}>
        {(list) => (list.length === 0 ? <Empty>No hay nada aquí ✦</Empty> : (
          <ul className="space-y-3">
            {list.map((r) => {
              const editing = status === 'edicion';
              const lacks = editing ? missing(r) : [];
              return (
                <li key={r.id} className="card flex flex-wrap items-center gap-4 p-5">
                  {editing && <BookCover book={r} className="!w-16 shrink-0 text-xs" />}
                  <div className="min-w-0 flex-1">
                    {r.status === 'borrador'
                      ? <p className="mb-1 text-sm text-mist">Borrador tuyo{r.wished ? ' · para tu lista de deseos' : ''}</p>
                      : (
                        <Link to={`/u/${r.username}`} className="mb-1 inline-flex items-center gap-2 text-sm hover:text-aurora">
                          <Avatar user={r} className="size-6 text-xs" />
                          <span className="font-semibold">{r.display_name}</span> <span className="text-mist">@{r.username}</span>
                        </Link>
                      )}
                    <p className="font-serif text-xl">{r.title} <span className="text-base text-mist">· {r.author}</span></p>
                    {r.series && <p className="text-sm text-mist">{r.series}{r.series_position && `, libro ${r.series_position}`}</p>}
                    <p className="text-sm text-mist">
                      {r.status === 'borrador' ? 'Creado' : 'Pedido'} el {day(r.created_at)}
                      {r.resolved_at && <> · {r.status === 'aprobada' ? 'publicado' : 'resuelto'} el {day(r.resolved_at)}</>}
                      {r.isbn && <> · ISBN {r.isbn}</>}
                    </p>
                    {r.note && r.status !== 'borrador' && <p className="mt-1 text-sm">«{r.note}»</p>}
                    {editing && (
                      <p className={`mt-2 text-sm ${lacks.length ? 'text-moon' : 'text-aurora'}`}>{lacks.length ? `Falta: ${lacks.join(', ')}` : '✓ Ficha completa'}</p>
                    )}
                    {r.reason && <p className="mt-1 text-sm text-rose">Motivo: {r.reason}</p>}
                  </div>
                  {status === 'pendiente' && (
                    <div className="flex gap-2">
                      <button type="button" className="btn-primary" onClick={() => accept(r)}>Aceptar</button>
                      <button type="button" className="btn-ghost" onClick={() => setModal({ kind: 'reject', request: r })}>Rechazar…</button>
                    </div>
                  )}
                  {editing && (
                    <div className="flex gap-2">
                      <button type="button" className="btn-primary" onClick={() => setModal({ kind: 'approve', request: r })}>Editar y publicar…</button>
                      <button type="button" className="btn-ghost" onClick={() => setModal({ kind: 'reject', request: r })}>{r.status === 'borrador' ? 'Descartar…' : 'Rechazar…'}</button>
                    </div>
                  )}
                  {r.status === 'aprobada' && r.book_id && <Link to={`/books/${r.book_id}`} className="btn-ghost">Ver libro</Link>}
                </li>
              );
            })}
          </ul>
        ))}
      </Loaded>
      {modal?.kind === 'approve' && <ApproveForm request={modal.request} onDone={reload} onClose={() => setModal(null)} />}
      {modal?.kind === 'reject' && <RejectForm request={modal.request} onDone={reload} onClose={() => setModal(null)} />}
    </>
  );
}

/** Lo que falta en el catálogo: libros sin portada o sin sinopsis, para ir completándolos */
export function AdminCatalog() {
  const { books, status, error, reload } = useCatalog();
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  if (status === 'loading') return <Loader />;
  if (error) return <p role="alert" className="text-rose">{error}</p>;
  const lists = [
    ['Sin portada', books.filter((b) => !b.cover)],
    ['Sin sinopsis', books.filter((b) => !b.synopsis)],
    ['Sin género', books.filter((b) => !b.genre)],
    ['Sin páginas', books.filter((b) => !b.pages)],
  ];
  return (
    <>
      <PageHeader title="Catálogo" subtitle={`${books.length} libros · ${new Set(books.map((b) => b.author_id)).size} autores`}>
        <button type="button" className="btn-primary" onClick={() => setCreating(true)}>+ Añadir al catálogo</button>
      </PageHeader>
      <p className="mb-6 text-sm text-mist">Pulsa un libro para completar su ficha.</p>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {lists.map(([title, list]) => (
          <section key={title} className="card p-5">
            <h2 className="mb-3 text-sm tracking-[0.15em] uppercase">{title} · {list.length}</h2>
            <ul className="max-h-80 space-y-1 overflow-y-auto text-sm">
              {list.map((b) => <li key={b.id}><button type="button" onClick={() => setEditing(b)} className="text-left hover:text-rose">{b.title}</button> <span className="text-mist">· {b.author}</span></li>)}
              {list.length === 0 && <li className="text-mist">Nada pendiente ✦</li>}
            </ul>
          </section>
        ))}
      </div>
      {creating && <AddToCatalogForm onDone={reload} onClose={() => setCreating(false)} />}
      {editing && <CatalogEditForm book={editing} onDone={reload} onClose={() => setEditing(null)} />}
    </>
  );
}

export function AdminUsers() {
  const { user: me } = useAuth();
  const users = useApi('/admin/users');
  const [error, setError] = useState(null);
  const [banning, setBanning] = useState(null);
  const unban = async (u) => {
    setError(null);
    try {
      await api(`/admin/users/${u.id}/ban`, { method: 'DELETE' });
      await users.reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const setRole = async (u, role) => {
    setError(null);
    try {
      await api(`/admin/users/${u.id}/role`, { method: 'PUT', body: { role } });
      users.setData((list) => list.map((x) => (x.id === u.id ? { ...x, role } : x)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Usuarios" />
      {error && <p role="alert" className="mb-4 text-rose">{error}</p>}
      <Loaded result={users}>
        {(list) => (
          <div className="card relative overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs tracking-[0.12em] text-mist uppercase">
                <tr><th className="p-3">Lector</th><th className="p-3">Email</th><th className="p-3">Libros</th><th className="p-3">Alta</th><th className="p-3">Estado</th><th className="p-3">Rol</th><th className="p-3"><span className="sr-only">Baneo</span></th></tr>
              </thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u.id} className="border-t border-line/40">
                    <td className="p-3"><Link to={`/u/${u.username}`} className="font-semibold hover:text-rose">{u.display_name}</Link> <span className="text-mist">@{u.username}</span></td>
                    <td className="p-3 text-mist">{u.email ?? '—'}</td>
                    <td className="p-3">{u.books}</td>
                    <td className="p-3 text-mist">{day(u.created_at)}</td>
                    <td className="p-3">
                      {u.banned_at ? <span className="text-rose" title={u.ban_reason}>Baneada · {u.ban_reason}</span>
                        : u.deactivated_at ? <span className="text-rose">Borrándose</span> : u.email_verified_at ? 'Activa' : <span className="text-mist">Email sin confirmar</span>}
                    </td>
                    <td className="p-3">
                      <select aria-label={`Rol de ${u.username}`} value={u.role} disabled={u.id === me.id} onChange={(e) => setRole(u, e.target.value)} className="field py-1">
                        <option value="reader">Lector</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="p-3 text-right">
                      {u.banned_at ? (
                        <button type="button" className="btn-ghost py-1 text-sm" onClick={() => unban(u)}>Quitar baneo</button>
                      ) : u.role !== 'admin' && (
                        <button type="button" className="btn-ghost py-1 text-sm hover:text-rose" onClick={() => setBanning(u)}>Banear…</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Loaded>
      {banning && <BanForm user={banning} onDone={users.reload} onClose={() => setBanning(null)} />}
    </>
  );
}

/** Banear pide un motivo: queda anotado en Usuarios */
function BanForm({ user, onDone, onClose }) {
  const save = useSubmit();
  const submit = (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    save.run(async () => {
      await api(`/admin/users/${user.id}/ban`, { method: 'PUT', body });
      onDone();
      onClose();
    });
  };
  return (
    <Modal title={`Banear a @${user.username}`} onClose={onClose} size="max-w-md">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-mist">No podrá entrar en su cuenta y su perfil, citas, opiniones y mensajes del foro dejarán de verse. No se borra nada: puedes quitar el baneo cuando quieras.</p>
        <label className="block"><span className="label">Motivo</span>
          <textarea name="reason" required maxLength={300} rows={3} className="field" autoFocus />
        </label>
        {save.error && <p role="alert" className="text-rose">{save.error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-danger" disabled={save.busy}>Banear</button>
        </div>
      </form>
    </Modal>
  );
}

export function AdminForum() {
  const threads = useApi('/forum/latest?limit=100');
  const [error, setError] = useState(null);

  const act = async (fn) => {
    setError(null);
    try {
      await fn();
      await threads.reload();
    } catch (err) {
      setError(err.message);
    }
  };
  const moderate = (t, change) => act(() => api(`/forum/threads/${t.id}`, { method: 'PUT', body: { pinned: t.pinned, locked: t.locked, ...change } }));
  const remove = (t) => window.confirm(`¿Borrar el hilo «${t.title}» con todas sus respuestas?`) && act(() => api(`/forum/threads/${t.id}`, { method: 'DELETE' }));

  return (
    <>
      <PageHeader title="Foro" subtitle="Últimos 100 hilos con actividad" />
      {error && <p role="alert" className="mb-4 text-rose">{error}</p>}
      <Loaded result={threads}>
        {(list) => (list.length === 0 ? <Empty>Aún no hay hilos.</Empty> : (
          <ul className="space-y-2">
            {list.map((t) => (
              <li key={t.id} className="card flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <Link to={`/forum/threads/${t.id}`} className="font-semibold hover:text-rose">{t.pinned && '📌 '}{t.locked && '🔒 '}{t.title}</Link>
                  <p className="text-xs text-mist">{t.category} · @{t.username} · {t.replies} respuestas</p>
                </div>
                <button type="button" className="btn-ghost py-1 text-sm" onClick={() => moderate(t, { pinned: !t.pinned })}>{t.pinned ? 'Desfijar' : 'Fijar'}</button>
                <button type="button" className="btn-ghost py-1 text-sm" onClick={() => moderate(t, { locked: !t.locked })}>{t.locked ? 'Abrir' : 'Cerrar'}</button>
                <button type="button" className="btn-ghost py-1 text-sm hover:text-rose" onClick={() => remove(t)}>Borrar</button>
              </li>
            ))}
          </ul>
        ))}
      </Loaded>
    </>
  );
}

/** Lo que se ha mandado a moderación: oculto del foro hasta restaurarlo o borrarlo */
export function AdminModeration() {
  const items = useApi('/admin/moderation');
  const [error, setError] = useState(null);
  const act = async (x, method, path) => {
    if (method === 'DELETE' && !window.confirm(x.kind === 'thread' ? `¿Borrar el hilo «${x.title}» con todas sus respuestas?` : '¿Borrar este mensaje?')) return;
    setError(null);
    try {
      await api(`/admin/moderation/${x.kind}/${x.id}${path}`, { method });
      items.setData((list) => list.filter((y) => !(y.kind === x.kind && y.id === x.id)));
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <>
      <PageHeader title="Moderación" subtitle="Mensajes del foro ocultos a la espera de que decidas" />
      {error && <p role="alert" className="mb-4 text-rose">{error}</p>}
      <Loaded result={items}>
        {(list) => (list.length === 0 ? <Empty>No hay nada en moderación ✦</Empty> : (
          <ul className="space-y-3">
            {list.map((x) => (
              <li key={`${x.kind}-${x.id}`} className="card p-5">
                <p className="text-xs tracking-[0.12em] text-rose uppercase">{x.kind === 'thread' ? 'Hilo entero' : 'Respuesta'} · @{x.username} · oculto el {day(x.hidden_at)}</p>
                <p className="mt-2 text-sm text-mist">En «{x.title}»</p>
                <RichText text={x.body} images={x.images} className="mt-3 border-l-2 border-rose/50 pl-4" />
                <div className="mt-4 flex gap-2">
                  <button type="button" className="btn-ghost text-sm" onClick={() => act(x, 'POST', '/restore')}>Restaurar</button>
                  <button type="button" className="btn-danger text-sm" onClick={() => act(x, 'DELETE', '')}>Borrar</button>
                </div>
              </li>
            ))}
          </ul>
        ))}
      </Loaded>
    </>
  );
}

const KIND = { review: 'Opinión', quote: 'Cita', thread: 'Hilo', post: 'Mensaje del foro', message: 'Mensaje privado', user: 'Usuario', wall: 'Publicación del muro' };

const REPORT_TABS = [
  ['pendiente', 'Activas', 'Denuncias sin revisar. Bórralo, mándalo a moderación o recházala si no hay nada que hacer.'],
  ['aceptada', 'Aceptadas', 'Se borró el contenido o se mandó a moderación. El texto queda guardado aquí.'],
  ['rechazada', 'Rechazadas', 'Se revisaron y se dejó el contenido como estaba.'],
];
const ACTION = { remove: 'Contenido borrado', hide: 'Mandado a moderación', none: 'Sin cambios' };

export function AdminReports() {
  const [status, setStatus] = useState('pendiente');
  const reports = useApi(`/admin/reports?status=${status}`);
  const counts = useApi('/admin/reports/counts');
  const [error, setError] = useState(null);

  const resolve = async (r, action) => {
    const ask = { remove: r.kind === 'user' ? 'Se baneará la cuenta (puedes quitarlo en Usuarios). ¿Seguro?' : 'Se borrará el contenido denunciado. ¿Seguro?' };
    if (ask[action] && !window.confirm(ask[action])) return;
    setError(null);
    try {
      await api(`/admin/reports/${r.id}/resolve`, { method: 'POST', body: { action } });
      reports.setData((list) => list.filter((x) => x.id !== r.id));
      counts.reload();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Denuncias" />
      <div role="tablist" aria-label="Estado" className="mb-3 flex flex-wrap gap-2">
        {REPORT_TABS.map(([s, label]) => (
          <button key={s} type="button" role="tab" aria-selected={status === s} onClick={() => setStatus(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${status === s ? 'bg-rose/15 text-rose' : 'text-mist hover:text-rose'}`}>
            {label}{counts.data?.[s] > 0 && <span className="ml-1.5 rounded-full bg-dusk-2 px-2 py-0.5 text-xs text-starlight">{counts.data[s]}</span>}
          </button>
        ))}
      </div>
      <p className="mb-6 text-sm text-mist">{REPORT_TABS.find(([s]) => s === status)[2]}</p>
      {error && <p role="alert" className="mb-4 text-rose">{error}</p>}
      <Loaded result={reports}>
        {(list) => (list.length === 0 ? <Empty>{status === 'pendiente' ? 'No hay denuncias pendientes ✦' : 'No hay nada aquí ✦'}</Empty> : (
          <ul className="space-y-3">
            {list.map((r) => (
              <li key={r.id} className="card p-5">
                <p className="text-xs tracking-[0.12em] text-rose uppercase">{KIND[r.kind]} · denunciado por @{r.reporter} el {day(r.created_at)}</p>
                <p className="mt-2 text-sm text-mist">Motivo: {r.reason}</p>
                {r.content || r.images?.length ? <RichText text={r.content} images={r.images} className="mt-3 border-l-2 border-rose/50 pl-4" />
                  : <p className="mt-3 border-l-2 border-rose/50 pl-4 text-mist italic">Ya no existe.</p>}
                {r.kind === 'review' && r.book_id && <Link to={`/books/${r.book_id}`} className="mt-2 inline-block text-sm text-aurora">Ver el libro</Link>}
                {r.kind === 'thread' && status !== 'aceptada' && <Link to={`/forum/threads/${r.target_id}`} className="mt-2 inline-block text-sm text-aurora">Ver el hilo</Link>}
                {status === 'pendiente' ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" className="btn-ghost text-sm" onClick={() => resolve(r, 'none')}>Rechazar</button>
                    {r.content && ['thread', 'post'].includes(r.kind) && <button type="button" className="btn-ghost text-sm" onClick={() => resolve(r, 'hide')}>Mandar a moderación</button>}
                    {r.content && <button type="button" className="btn-danger text-sm" onClick={() => resolve(r, 'remove')}>{r.kind === 'user' ? 'Banear la cuenta' : 'Borrar el contenido'}</button>}
                  </div>
                ) : (
                  <p className={`mt-3 text-sm ${status === 'aceptada' ? 'text-aurora' : 'text-mist'}`}>
                    {r.kind === 'user' && r.action === 'remove' ? 'Cuenta baneada' : ACTION[r.action] ?? 'Resuelta'}{r.resolved_at && ` el ${day(r.resolved_at)}`}
                  </p>
                )}
              </li>
            ))}
          </ul>
        ))}
      </Loaded>
    </>
  );
}
