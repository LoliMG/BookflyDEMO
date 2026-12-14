import { useState } from 'react';
import { Link } from 'react-router';
import { Avatar } from '../Avatar/Avatar';
import { BookCover } from '../BookCover/BookCover';
import { RichEditor } from '../RichEditor/RichEditor';
import { RichText } from '../RichText/RichText';
import { ReportButton } from '../ReportButton/ReportButton';
import { Loaded } from '../UI/Loader/Loader';
import { EmptySky } from '../UI/EmptySky/EmptySky';
import { useAuth } from '../../contexts/AuthContext';
import { useLibrary } from '../../contexts/LibraryContext';
import { api, readForm } from '../../helpers/api';
import { useApi } from '../../hooks/useApi';
import { useSubmit } from '../../hooks/useSubmit';

const when = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Escribir en tu muro: texto, hasta 4 fotos y, si quieres, uno de tus libros */
function Composer({ onPosted }) {
  const { books } = useLibrary();
  const save = useSubmit();
  // Primero lo que estás leyendo, luego el resto por título
  const options = books.toSorted((a, b) => (b.status === 'leyendo') - (a.status === 'leyendo') || a.title.localeCompare(b.title));

  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    save.run(async () => {
      onPosted(await api('/wall', { method: 'POST', body: readForm(form) }));
      form.reset();
    });
  };

  return (
    <form onSubmit={submit} className="card mb-6 grid gap-3 p-5">
      <div><span className="label" id="wall-body">¿Qué estás leyendo?</span>
        <RichEditor photos rows={3} maxLength={3000} aria-labelledby="wall-body" placeholder="Cuenta qué te parece, comparte una foto de tu rincón de lectura…" /></div>
      <label className="grid gap-1 text-sm text-mist">
        Libro (opcional)
        <select name="book_id" className="field" defaultValue="">
          <option value="">Ninguno</option>
          {options.map((b) => <option key={b.id} value={b.id}>{b.status === 'leyendo' ? '📖 ' : ''}{b.title}</option>)}
        </select>
      </label>
      {save.error && <p role="alert" className="text-rose">{save.error}</p>}
      <button type="submit" className="btn-primary justify-self-end" disabled={save.busy}>Publicar</button>
    </form>
  );
}

/** Una publicación del muro con su ♥, sus comentarios y sus acciones */
export function WallPost({ post, onChange, onRemove, showAuthor = false }) {
  const { user } = useAuth();
  const [error, setError] = useState(null);
  const mine = user?.id === post.user_id;
  const act = async (fn) => {
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    }
  };

  const like = () => act(async () => {
    await api(`/wall/${post.id}/like`, { method: post.liked ? 'DELETE' : 'PUT' });
    onChange({ ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) });
  });
  const remove = () => window.confirm('¿Borrar esta publicación?') && act(async () => {
    await api(`/wall/${post.id}`, { method: 'DELETE' });
    onRemove(post.id);
  });
  const comment = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    act(async () => {
      onChange(await api(`/wall/${post.id}/comments`, { method: 'POST', body: { body: new FormData(form).get('body') } }));
      form.reset();
    });
  };
  const removeComment = (c) => window.confirm('¿Borrar este comentario?') && act(async () => {
    await api(`/wall/comments/${c.id}`, { method: 'DELETE' });
    onChange({ ...post, comments: post.comments.filter((x) => x.id !== c.id) });
  });

  return (
    <li className="card card-glow p-5">
      <header className="mb-3 flex items-center gap-3">
        {showAuthor && <Avatar user={post} />}
        <div className="min-w-0">
          {showAuthor && <Link to={`/u/${post.username}`} className="font-semibold text-starlight hover:text-aurora">{post.display_name}</Link>}
          <p className="text-xs text-mist">{when(post.created_at)}</p>
        </div>
        <span className="ml-auto flex items-center gap-1">
          {(mine || user?.role === 'admin') && (
            <button type="button" onClick={remove} aria-label="Borrar" title="Borrar" className="rounded-full px-1.5 py-0.5 text-base leading-none text-mist transition hover:bg-dusk-2 hover:text-rose">🗑</button>
          )}
          {user && !mine && <ReportButton kind="wall" targetId={post.id} icon className="rounded-full px-1.5 py-0.5 text-base leading-none transition hover:bg-rose/15" />}
        </span>
      </header>

      <RichText text={post.body} images={post.images} className="text-starlight/90" />
      {post.book_id && (
        <Link to={`/books/${post.book_id}`} className="mt-3 flex items-center gap-3 rounded-lg bg-dusk-2/60 p-2 transition hover:bg-dusk-2">
          <span className="w-10 shrink-0"><BookCover book={{ title: post.book_title, cover: post.book_cover }} /></span>
          <span className="min-w-0"><span className="block truncate text-starlight">{post.book_title}</span><span className="text-sm text-mist">{post.book_author}</span></span>
        </Link>
      )}

      <div className="mt-3 flex items-center gap-2 text-sm text-mist">
        {user && !mine ? (
          <button type="button" onClick={like} aria-pressed={post.liked} aria-label={post.liked ? 'Quitar me gusta' : 'Me gusta'}
            className={`rounded-full px-2 py-1 transition hover:bg-rose/15 ${post.liked ? 'text-rose' : 'hover:text-rose'}`}>{post.liked ? '♥' : '♡'} {post.likes}</button>
        ) : <span className="px-2 py-1">♥ {post.likes}</span>}
        <span>💬 {post.comments.length}</span>
      </div>

      {post.comments.length > 0 && (
        <ul className="mt-3 space-y-2 border-t border-line/40 pt-3">
          {post.comments.map((c) => (
            <li key={c.id} className="flex items-start gap-2 text-sm">
              <Avatar user={c} className="size-7 shrink-0 text-xs" />
              <p className="min-w-0 flex-1 break-words"><Link to={`/u/${c.username}`} className="font-semibold text-starlight hover:text-aurora">{c.display_name}</Link> <span className="text-starlight/85">{c.body}</span></p>
              {user && (c.user_id === user.id || mine || user.role === 'admin') && (
                <button type="button" onClick={() => removeComment(c)} aria-label="Borrar comentario" title="Borrar" className="text-mist hover:text-rose">✕</button>
              )}
            </li>
          ))}
        </ul>
      )}
      {user && (
        <form onSubmit={comment} className="mt-3 flex gap-2">
          <input name="body" required maxLength={1000} placeholder="Escribe un comentario…" aria-label="Comentario" className="field min-w-0 flex-1 text-sm" />
          <button type="submit" className="btn-ghost text-sm">Enviar</button>
        </form>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-rose">{error}</p>}
    </li>
  );
}

/** Lista de publicaciones que se pueden actualizar en el sitio (♥, comentarios, borrar) */
export function WallList({ result, empty, showAuthor }) {
  const update = (p) => result.setData((list) => list.map((x) => (x.id === p.id ? p : x)));
  const remove = (id) => result.setData((list) => list.filter((x) => x.id !== id));
  return (
    <Loaded result={result}>
      {(list) => (list.length ? (
        <ul className="space-y-4">{list.map((p) => <WallPost key={p.id} post={p} onChange={update} onRemove={remove} showAuthor={showAuthor} />)}</ul>
      ) : <EmptySky>{empty}</EmptySky>)}
    </Loaded>
  );
}

/** El muro de un perfil; si es el tuyo, con la caja para escribir */
export function Wall({ username, mine = false }) {
  const posts = useApi(`/wall/users/${username}`);
  return (
    <div className="mx-auto max-w-2xl">
      {mine && <Composer onPosted={(p) => posts.setData((list) => [p, ...(list ?? [])])} />}
      <WallList result={posts} empty={mine ? 'Aún no has publicado nada. Cuenta qué estás leyendo ✦' : 'Aún no ha publicado nada.'} />
    </div>
  );
}

/** /me/wall — tu muro */
export function MyWall() {
  const { user } = useAuth();
  return <Wall username={user.username} mine />;
}
