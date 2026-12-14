import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Avatar } from '../../components/Avatar/Avatar';
import { CoverTile } from '../../components/CoverTile/CoverTile';
import { ReportButton } from '../../components/ReportButton/ReportButton';
import { Loader } from '../../components/UI/Loader/Loader';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../helpers/api';
import { useApi } from '../../hooks/useApi';
import { plural } from '../../helpers/text';
import { NotFound } from '../NotFound/NotFound';
import { PageTitle } from '../../components/PageHeader/PageHeader';
import { QuoteCard } from '../../components/QuoteCard/QuoteCard';
import { Wall } from '../../components/Wall/Wall';

/** Botones según la relación: añadir, cancelar, aceptar, quitar amigo; escribir; bloquear */
function Actions({ profile, onChange }) {
  const [error, setError] = useState(null);
  const { id } = profile.user;
  const act = async (path, method) => {
    setError(null);
    try {
      await api(path, { method });
      onChange();
    } catch (err) {
      setError(err.message);
    }
  };
  const FRIEND = {
    null: <button type="button" className="btn-primary" onClick={() => act(`/friends/${id}`, 'POST')}>+ Añadir a amigos</button>,
    enviada: <button type="button" className="btn-ghost" onClick={() => act(`/friends/${id}`, 'DELETE')}>Solicitud enviada · Cancelar</button>,
    recibida: <button type="button" className="btn-primary" onClick={() => act(`/friends/${id}/accept`, 'PUT')}>Aceptar solicitud</button>,
    amigos: <button type="button" className="btn-ghost" onClick={() => window.confirm('¿Quitar de tus amigos?') && act(`/friends/${id}`, 'DELETE')}>✓ Amigos</button>,
  };

  if (profile.i_blocked) {
    return <button type="button" className="btn-ghost" onClick={() => act(`/blocks/${id}`, 'DELETE')}>Desbloquear</button>;
  }
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {FRIEND[profile.friendship]}
      {profile.can_message && <Link to={`/me/messages/${id}`} state={{ person: profile.user }} className="btn-ghost">Enviar mensaje</Link>}
      <button type="button" className="text-xs text-mist hover:text-rose"
        onClick={() => window.confirm('No podrá escribirte ni ver tu perfil, y dejaréis de ser amigos. ¿Bloquear?') && act(`/blocks/${id}`, 'POST')}>
        Bloquear
      </button>
      <ReportButton kind="user" targetId={id} icon className="rounded-full px-1.5 py-0.5 text-base leading-none transition hover:bg-rose/15" />
      {error && <p role="alert" className="w-full text-center text-sm text-rose">{error}</p>}
    </div>
  );
}

/** /u/:username — perfil público de un lector */
export function Profile() {
  const { username } = useParams();
  const { user } = useAuth();
  const profile = useApi(`/users/${username}`);
  const [tab, setTab] = useState('books');

  if (profile.loading) return <Loader />;
  if (profile.error) return <NotFound message={profile.error} />;
  const p = profile.data;
  const reading = p.books.filter((b) => b.status === 'leyendo');

  return (
    <>
      <header className="mb-10 text-center">
        <Avatar user={p.user} className="mx-auto size-24 text-4xl" />
        <PageTitle>{p.user.display_name}</PageTitle>
        <h1 className="mt-5 font-serif text-4xl tracking-normal normal-case">{p.user.display_name}</h1>
        <p className="mt-1 text-sm text-mist">@{p.user.username}{p.can_see && ` · ${plural(p.books.length, 'libro', 'libros')}`}</p>
        {p.user.bio && <p className="mx-auto mt-3 max-w-lg font-serif text-lg text-starlight/85 italic">{p.user.bio}</p>}
        <div className="mt-5">
          {p.is_me ? <Link to="/account" className="btn-ghost">Editar perfil</Link> : user ? <Actions profile={p} onChange={profile.reload} /> : (
            <Link to="/signup" className="btn-ghost">Crea tu cuenta para añadir amigos</Link>
          )}
        </div>
      </header>

      {!p.can_see ? (
        <p className="card mx-auto max-w-md p-6 text-center text-mist">🔒 Esta biblioteca es privada. Solo la ven sus amigos.</p>
      ) : (
        <>
          {reading.length > 0 && (
            <p className="mb-6 text-center text-sm text-mist">
              Leyendo ahora: {reading.map((b, i) => <span key={b.id}>{i > 0 && ', '}<Link to={`/books/${b.id}`} className="text-aurora hover:text-moon">{b.title}</Link></span>)}
            </p>
          )}
          <div role="tablist" className="mb-6 flex justify-center gap-2 border-b border-line/50">
            {[['books', `Biblioteca · ${p.books.length}`], ['wall', 'Muro'], ['quotes', `Citas · ${p.quotes.length}`]].map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`border-b-2 px-4 py-2 text-sm font-semibold ${tab === id ? 'border-moon text-moon' : 'border-transparent text-mist hover:text-aurora'}`}>{label}</button>
            ))}
          </div>
          {tab === 'books' && (p.books.length
            ? <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">{p.books.map((b) => <li key={b.id}><CoverTile book={b} /></li>)}</ul>
            : <p className="text-center text-mist">Aún no tiene libros.</p>)}
          {tab === 'wall' && <Wall username={p.user.username} mine={p.is_me} />}
          {tab === 'quotes' && (p.quotes.length ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {p.quotes.map((q) => (
                <QuoteCard key={q.id} quote={q} />
              ))}
            </ul>
          ) : <p className="text-center text-mist">No ha compartido citas.</p>)}
        </>
      )}
    </>
  );
}
