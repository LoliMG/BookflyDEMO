import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { Avatar } from '../../components/Avatar/Avatar';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ReportButton } from '../../components/ReportButton/ReportButton';
import { Loaded, Loader } from '../../components/UI/Loader/Loader';
import { useAuth } from '../../contexts/AuthContext';
import { useLibrary } from '../../contexts/LibraryContext';
import { api, readForm } from '../../helpers/api';
import { plural } from '../../helpers/text';
import { useApi } from '../../hooks/useApi';
import { useSubmit } from '../../hooks/useSubmit';
import { NotFound } from '../NotFound/NotFound';
import { RichEditor } from '../../components/RichEditor/RichEditor';
import { RichText } from '../../components/RichText/RichText';
import { SendToFriends } from '../../components/SendToFriends/SendToFriends';
import { bookflyLink } from '../../helpers/share';
import { EmptySky } from '../../components/UI/EmptySky/EmptySky';

const when = (iso) => new Date(iso).toLocaleString('es-ES', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Lista de hilos: la usan la categoría, "Mis hilos" y la portada del foro */
export function ThreadList({ threads, empty }) {
  if (!threads.length) return <EmptySky>{empty}</EmptySky>;
  return (
    <ul className="card divide-y divide-line/40">
      {threads.map((t) => (
        <li key={t.id} className="flex items-center gap-4 p-4">
          <Avatar user={t} className="size-9 text-sm" />
          <div className="min-w-0 flex-1">
            <Link to={`/forum/threads/${t.id}`} className="font-semibold hover:text-aurora">
              {t.pinned && <span title="Fijado">📌 </span>}{t.locked && <span title="Cerrado">🔒 </span>}{t.title}
            </Link>
            <p className="truncate text-xs text-mist">
              {t.display_name} · {t.category}{t.book_title && <> · sobre <span className="text-moon">{t.book_title}</span></>}
            </p>
          </div>
          <div className="shrink-0 text-right text-xs text-mist">
            <p>{t.replies} <span className="max-sm:hidden">{t.replies === 1 ? 'respuesta' : 'respuestas'}</span><span className="sm:hidden" aria-hidden="true">💬</span></p>
            <p className="max-sm:hidden">{when(t.last_post_at)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Botón "Nuevo hilo": sin sesión lleva a Entrar */
function NewThreadButton({ categoryId }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Link to="/login" state={{ from: location.pathname }} className="btn-ghost">Entra para participar</Link>;
  return <Link to={`/forum/new${categoryId ? `?category=${categoryId}` : ''}`} className="btn-primary">+ Nuevo hilo</Link>;
}

/** /forum — categorías y últimos hilos */
export function Forum() {
  const categories = useApi('/forum');
  const latest = useApi('/forum/latest?limit=10');
  return (
    <>
      <PageHeader title="Foro" subtitle="Charla con otros lectores"><NewThreadButton /></PageHeader>
      <Loaded result={categories}>
        {(list) => (
          <ul className="mb-12 grid gap-4 sm:grid-cols-2">
            {list.map((c) => (
              <li key={c.id}>
                <Link to={`/forum/c/${c.id}`} className="card card-glow block h-full p-5">
                  <h2 className="text-lg">{c.name}</h2>
                  {c.description && <p className="mt-1 text-sm text-mist">{c.description}</p>}
                  <p className="mt-3 text-xs text-mist">{plural(Number(c.threads), 'hilo', 'hilos')}{c.last_post_at && ` · último mensaje ${when(c.last_post_at)}`}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
      <h2 className="mb-4 text-xl tracking-[0.16em] uppercase">Últimos mensajes</h2>
      <Loaded result={latest}>{(list) => <ThreadList threads={list} empty="Aún no hay hilos. ¡Abre el primero!" />}</Loaded>
    </>
  );
}

/** /forum/c/:id — los hilos de una categoría */
export function ForumCategory() {
  const { id } = useParams();
  const categories = useApi('/forum');
  const threads = useApi(`/forum/categories/${id}`);
  const category = categories.data?.find((c) => c.id === Number(id));
  if (categories.data && !category) return <NotFound message="Esta categoría no existe." />;
  return (
    <>
      <Link to="/forum" className="mb-4 inline-block text-sm text-mist hover:text-aurora">Foro</Link>
      <PageHeader title={category?.name ?? 'Foro'} subtitle={category?.description}><NewThreadButton categoryId={id} /></PageHeader>
      <Loaded result={threads}>{(list) => <ThreadList threads={list} empty="Aún no hay hilos en esta categoría." />}</Loaded>
    </>
  );
}

/** /forum/new — abrir un hilo (opcionalmente sobre un libro de tu colección) */
export function NewThread() {
  const categories = useApi('/forum');
  const { books } = useLibrary();
  const navigate = useNavigate();
  const params = new URLSearchParams(useLocation().search);
  const save = useSubmit();

  const submit = (e) => {
    e.preventDefault();
    const form = readForm(e.currentTarget);
    if (!form.get('book_id')) form.delete('book_id');
    save.run(async () => {
      const thread = await api('/forum/threads', { method: 'POST', body: form });
      navigate(`/forum/threads/${thread.id}`, { replace: true });
    });
  };

  return (
    <>
      <PageHeader title="Nuevo hilo" />
      <Loaded result={categories}>
        {(list) => (
          <form onSubmit={submit} className="card mx-auto grid max-w-2xl gap-4 p-6">
            <label><span className="label">Categoría</span>
              <select name="category_id" required defaultValue={params.get('category') ?? ''} className="field">
                <option value="" disabled>Elige…</option>
                {list.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label><span className="label">Título</span><input name="title" required maxLength={150} className="field" /></label>
            <label><span className="label">Sobre un libro <span className="font-normal opacity-70">(opcional)</span></span>
              <select name="book_id" defaultValue="" className="field">
                <option value="">Ninguno</option>
                {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
              </select>
            </label>
            <div><span className="label" id="new-thread-body">Mensaje</span><RichEditor photos required rows={8} maxLength={10000} aria-labelledby="new-thread-body" /></div>
            <p className="text-xs text-mist">Avisa de los spoilers en el título. Sé amable: <Link to="/info/normas" className="text-aurora">normas de la comunidad</Link>.</p>
            {save.error && <p role="alert" className="text-rose">{save.error}</p>}
            <div className="flex justify-end gap-3">
              <Link to="/forum" className="btn-ghost">Cancelar</Link>
              <button type="submit" className="btn-primary" disabled={save.busy}>Publicar</button>
            </div>
          </form>
        )}
      </Loaded>
    </>
  );
}

/** /forum/threads/:id — el hilo con sus mensajes y la caja para responder */
export function ForumThread() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const thread = useApi(`/forum/threads/${id}`);
  const reply = useSubmit();
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // id del mensaje que se está editando
  const replyForm = useRef(null);
  // Con #post-N en la dirección (p. ej. un enlace enviado por mensaje), baja hasta esa publicación cuando carga y la resalta
  const loaded = Boolean(thread.data);
  useEffect(() => {
    const target = loaded && location.hash && document.getElementById(location.hash.slice(1));
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.add('ring-2', 'ring-moon/70');
    const t = setTimeout(() => target.classList.remove('ring-2', 'ring-moon/70'), 2500);
    return () => clearTimeout(t);
  }, [loaded, location.hash]);

  const saveEdit = async (e, post) => {
    e.preventDefault();
    try {
      await api(`/forum/posts/${post.id}`, { method: 'PUT', body: { body: new FormData(e.currentTarget).get('body') } });
      setEditing(null);
      setError(null);
      await thread.reload();
    } catch (err) {
      setError(err.message);
    }
  };

  /** Ejecuta una acción de la API y enseña su error arriba si falla */
  const act = async (fn) => {
    try {
      setError(null);
      await fn();
    } catch (err) {
      setError(err.message);
    }
  };
  const like = (post) => act(async () => {
    await api(`/forum/posts/${post.id}/like`, { method: post.liked ? 'DELETE' : 'PUT' });
    const change = { liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) };
    thread.setData((d) => ({ ...d, posts: d.posts.map((p) => (p.id === post.id ? { ...p, ...change } : p)) }));
  });
  const toggleFollow = () => act(async () => {
    await api(`/forum/threads/${id}/follow`, { method: thread.data.following ? 'DELETE' : 'PUT' });
    thread.setData((d) => ({ ...d, following: !d.following }));
  });
  /** Pone el mensaje (sin las citas que ya traía, y recortado) como cita al final de tu respuesta */
  const quotePost = (post) => {
    const area = replyForm.current.elements.body;
    const text = post.body.split('\n').filter((l) => !/^>/.test(l)).join(' ').replace(/\s+/g, ' ').trim();
    const cut = text.length > 300 ? `${text.slice(0, 300)}…` : text;
    area.value = `${area.value ? `${area.value.trimEnd()}\n\n` : ''}> **${post.display_name}** escribió:\n> ${cut}\n\n`;
    area.focus();
    area.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    reply.run(async () => {
      thread.setData(await api(`/forum/threads/${id}/posts`, { method: 'POST', body: readForm(form) }));
      form.reset();
    });
  };

  const remove = async (post, isFirst) => {
    if (!window.confirm(isFirst ? 'Es el primer mensaje: se borrará el hilo entero. ¿Seguro?' : '¿Borrar este mensaje?')) return;
    try {
      await api(`/forum/posts/${post.id}`, { method: 'DELETE' });
      if (isFirst) navigate('/forum', { replace: true });
      else await thread.reload();
    } catch (err) {
      setError(err.message);
    }
  };

  /** Admin: lo oculta del foro y lo deja en Admin → Moderación. El primer mensaje oculta el hilo entero. */
  const hide = async (post, isFirst) => {
    if (!window.confirm(isFirst ? 'Es el primer mensaje: se ocultará el hilo entero hasta que lo revises en Moderación. ¿Seguro?' : '¿Ocultar este mensaje hasta revisarlo en Moderación?')) return;
    try {
      await api(`/forum/posts/${post.id}/hide`, { method: 'PUT' });
      if (isFirst) navigate('/forum', { replace: true });
      else await thread.reload();
    } catch (err) {
      setError(err.message);
    }
  };

  if (thread.loading) return <Loader />;
  if (thread.error) return <NotFound message={thread.error} />;
  const t = thread.data;
  const canWrite = user && !user.deletes_at && (!t.locked || user.role === 'admin');

  return (
    <>
      <Link to={`/forum/c/${t.category_id}`} className="mb-4 inline-block text-sm text-mist hover:text-aurora">Foro › {t.category}</Link>
      <PageHeader title={t.title} subtitle={t.book_title && `Sobre «${t.book_title}»`} />
      <div className="-mt-6 mb-6 flex flex-wrap items-center gap-4 text-sm">
        {t.book_id && <Link to={`/books/${t.book_id}`} className="text-aurora">Ver el libro →</Link>}
        {user && (
          <button type="button" onClick={toggleFollow} aria-pressed={t.following}
            title={t.following ? 'Te avisamos en la campanita cuando alguien responda' : 'Recibe un aviso cuando alguien responda'}
            className={`rounded-full px-3 py-1 font-semibold ring-1 transition ${t.following ? 'bg-moon/15 text-moon ring-moon/50' : 'text-mist ring-line hover:text-aurora'}`}>
            {t.following ? '🔔 Siguiendo' : '🔕 Seguir el hilo'}
          </button>
        )}
      </div>
      {t.locked && <p className="mb-6 rounded-xl bg-dusk-2 p-3 text-sm text-mist">🔒 Hilo cerrado: ya no admite respuestas.</p>}
      {error && <p role="alert" className="mb-4 text-rose">{error}</p>}
      <ol className="space-y-4">
        {t.posts.map((post, i) => (
          <li key={post.id} id={`post-${post.id}`} className="card p-5">
            <header className="mb-3 flex flex-wrap items-center gap-3 text-sm">
              <Avatar user={post} className="size-8 text-sm" />
              <Link to={`/u/${post.username}`} className="font-semibold hover:text-aurora">{post.display_name}</Link>
              <time dateTime={post.created_at} className="text-mist">{when(post.created_at)}</time>
              {post.edited_at && <span className="text-xs text-mist" title={when(post.edited_at)}>· editado</span>}
              {/* Acciones como iconos, igual que en el menú de las citas; el nombre sale al pasar el ratón */}
              <span className="ml-auto flex items-center gap-1 pointer-coarse:[&>button]:px-2.5 pointer-coarse:[&>button]:py-2">
                {user?.id === post.user_id && editing !== post.id && (
                  <button type="button" onClick={() => setEditing(post.id)} aria-label="Editar" title="Editar" className="rounded-full px-1.5 py-0.5 text-base leading-none text-mist transition hover:bg-dusk-2 hover:text-aurora">✎</button>
                )}
                {user && (post.user_id === user.id || user.role === 'admin') && (
                  <button type="button" onClick={() => remove(post, i === 0)} aria-label="Borrar" title="Borrar" className="rounded-full px-1.5 py-0.5 text-base leading-none text-mist transition hover:bg-dusk-2 hover:text-rose">🗑</button>
                )}
                {user?.role === 'admin' && (
                  <button type="button" onClick={() => hide(post, i === 0)} aria-label="Mandar a moderación" title="Mandar a moderación" className="rounded-full px-1.5 py-0.5 text-base leading-none text-mist transition hover:bg-dusk-2 hover:text-rose">⚑</button>
                )}
                <SendToFriends what={i === 0 ? 'este hilo' : 'esta publicación'} label="Enviar por mensaje"
                  message={i === 0
                    ? `💬 Hilo del foro: **${t.title}**\n${bookflyLink(`/forum/threads/${t.id}`, 'Abrir el hilo en Bookfly')}`
                    : `💬 Publicación de ${post.display_name} en «${t.title}»:\n> ${post.body.replace(/\s+/g, ' ').slice(0, 200)}${post.body.length > 200 ? '…' : ''}\n${bookflyLink(`/forum/threads/${t.id}#post-${post.id}`, 'Leerla en Bookfly')}`}
                  className="rounded-full px-1.5 py-0.5 text-base leading-none text-mist transition hover:bg-dusk-2 hover:text-aurora">✉</SendToFriends>
                {user && post.user_id !== user.id && <ReportButton kind={i === 0 ? 'thread' : 'post'} targetId={i === 0 ? t.id : post.id} icon className="rounded-full px-1.5 py-0.5 text-base leading-none transition hover:bg-dusk-2 hover:bg-rose/15" />}
              </span>
            </header>
            {editing === post.id ? (
              <form onSubmit={(e) => saveEdit(e, post)} onKeyDown={(e) => e.key === 'Escape' && setEditing(null)} className="grid gap-2">
                <RichEditor defaultValue={post.body} rows={4} maxLength={10000} aria-label="Editar mensaje" autoFocus />
                {post.images?.length > 0 && <RichText text="" images={post.images} />}
                <div className="flex justify-end gap-2">
                  <button type="button" className="btn-ghost px-3 py-1 text-sm" onClick={() => setEditing(null)}>Cancelar</button>
                  <button type="submit" className="btn-primary px-3 py-1 text-sm">Guardar</button>
                </div>
              </form>
            ) : <RichText text={post.body} images={post.images} className="text-starlight/90" />}
            <footer className="mt-3 flex items-center gap-2 text-sm text-mist">
              {user && post.user_id !== user.id ? (
                <button type="button" onClick={() => like(post)} aria-pressed={post.liked} aria-label={`${post.liked ? 'Quitar me gusta' : 'Me gusta'} (${post.likes})`}
                  className={`rounded-full px-2 py-1 transition hover:bg-rose/15 ${post.liked ? 'text-rose' : 'hover:text-rose'}`}>{post.liked ? '♥' : '♡'} {post.likes}</button>
              ) : post.likes > 0 && <span className="px-2 py-1">♥ {post.likes}</span>}
              {canWrite && editing !== post.id && (
                <button type="button" onClick={() => quotePost(post)} className="rounded-full px-2 py-1 transition hover:bg-dusk-2 hover:text-aurora">❝ Citar</button>
              )}
            </footer>
          </li>
        ))}
      </ol>
      {canWrite ? (
        <form ref={replyForm} onSubmit={submit} className="card mt-6 grid gap-3 p-5">
          <div><span className="label" id="reply-body">Responder</span><RichEditor photos rows={4} maxLength={10000} aria-labelledby="reply-body" /></div>
          {reply.error && <p role="alert" className="text-rose">{reply.error}</p>}
          <button type="submit" className="btn-primary justify-self-end" disabled={reply.busy}>Publicar respuesta</button>
        </form>
      ) : !user && (
        <Link to="/login" state={{ from: location.pathname }} className="btn-ghost mt-6">Entra para responder</Link>
      )}
    </>
  );
}

/** /me/threads — hilos que abriste o en los que respondiste */
export function MyThreads() {
  const threads = useApi('/forum/mine');
  return <Loaded result={threads}>{(list) => <ThreadList threads={list} empty="Aún no has escrito en el foro." />}</Loaded>;
}
