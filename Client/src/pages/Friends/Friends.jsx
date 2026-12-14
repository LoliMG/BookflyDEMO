import { useState } from 'react';
import { Link } from 'react-router';
import { Avatar } from '../../components/Avatar/Avatar';
import { Loader } from '../../components/UI/Loader/Loader';
import { api } from '../../helpers/api';
import { useApi } from '../../hooks/useApi';

function Person({ person, children }) {
  return (
    <li className="card flex items-center gap-4 p-4">
      <Avatar user={person} className="size-11 text-lg" />
      <Link to={`/u/${person.username}`} className="min-w-0 flex-1">
        <span className="block truncate font-semibold hover:text-aurora">{person.display_name}</span>
        <span className="block truncate text-sm text-mist">@{person.username}{person.bio && ` · ${person.bio}`}</span>
      </Link>
      {children}
    </li>
  );
}

/** /me/friends — buscar lectores, solicitudes recibidas y enviadas, amigos y bloqueados */
export function Friends() {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const friends = useApi('/friends');
  const blocked = useApi('/blocks');
  const found = useApi(search.length >= 2 ? `/users?q=${encodeURIComponent(search)}` : null);
  const [error, setError] = useState(null);

  const act = async (path, method) => {
    setError(null);
    try {
      await api(path, { method });
      await Promise.all([friends.reload(), blocked.reload()]);
    } catch (err) {
      setError(err.message);
    }
  };

  if (friends.loading) return <Loader />;
  const list = friends.data ?? [];
  const received = list.filter((f) => f.status === 'pendiente' && !f.sent_by_me);
  const sent = list.filter((f) => f.status === 'pendiente' && f.sent_by_me);
  const accepted = list.filter((f) => f.status === 'aceptada');
  const friendIds = new Set(list.map((f) => f.id));

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      {(error || friends.error) && <p role="alert" className="text-rose">{error ?? friends.error}</p>}
      <section aria-labelledby="find-title">
        <h2 id="find-title" className="mb-3 text-lg">Buscar lectores</h2>
        <form onSubmit={(e) => { e.preventDefault(); setSearch(query.trim()); }} className="flex gap-2">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} minLength={2} placeholder="Nombre o @usuario" aria-label="Buscar lectores" className="field" />
          <button type="submit" className="btn-primary">Buscar</button>
        </form>
        {search && found.data && (
          <ul className="mt-4 space-y-2">
            {found.data.length === 0 && <li className="text-mist">Nadie con «{search}».</li>}
            {found.data.map((p) => (
              <Person key={p.id} person={p}>
                {!friendIds.has(p.id) && <button type="button" className="btn-ghost text-sm" onClick={() => act(`/friends/${p.id}`, 'POST')}>+ Añadir</button>}
              </Person>
            ))}
          </ul>
        )}
      </section>

      {received.length > 0 && (
        <section aria-labelledby="received-title">
          <h2 id="received-title" className="mb-3 text-lg">Te quieren añadir · {received.length}</h2>
          <ul className="space-y-2">
            {received.map((p) => (
              <Person key={p.id} person={p}>
                <button type="button" className="btn-primary text-sm" onClick={() => act(`/friends/${p.id}/accept`, 'PUT')}>Aceptar</button>
                <button type="button" className="btn-ghost text-sm" onClick={() => act(`/friends/${p.id}`, 'DELETE')}>Rechazar</button>
              </Person>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="friends-title">
        <h2 id="friends-title" className="mb-3 text-lg">Amigos · {accepted.length}</h2>
        {accepted.length === 0 && <p className="text-mist">Aún no tienes amigos en Bookfly. Búscalos arriba o desde su perfil.</p>}
        <ul className="space-y-2">
          {accepted.map((p) => (
            <Person key={p.id} person={p}>
              <Link to={`/me/messages/${p.id}`} className="btn-ghost text-sm">Mensaje</Link>
            </Person>
          ))}
        </ul>
      </section>

      {sent.length > 0 && (
        <section aria-labelledby="sent-title">
          <h2 id="sent-title" className="mb-3 text-lg text-mist">Solicitudes enviadas</h2>
          <ul className="space-y-2">
            {sent.map((p) => (
              <Person key={p.id} person={p}>
                <button type="button" className="btn-ghost text-sm" onClick={() => act(`/friends/${p.id}`, 'DELETE')}>Cancelar</button>
              </Person>
            ))}
          </ul>
        </section>
      )}

      {blocked.data?.length > 0 && (
        <section aria-labelledby="blocked-title">
          <h2 id="blocked-title" className="mb-3 text-lg text-mist">Bloqueados</h2>
          <ul className="space-y-2">
            {blocked.data.map((p) => (
              <Person key={p.id} person={p}>
                <button type="button" className="btn-ghost text-sm" onClick={() => act(`/blocks/${p.id}`, 'DELETE')}>Desbloquear</button>
              </Person>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
