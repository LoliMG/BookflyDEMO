import { Link, useSearchParams } from 'react-router';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ReportButton } from '../../components/ReportButton/ReportButton';
import { ShareQuote } from '../../components/ShareQuote/ShareQuote';
import { Loader } from '../../components/UI/Loader/Loader';
import { useAuth } from '../../contexts/AuthContext';
import { normalize } from '../../helpers/text';
import { useApi } from '../../hooks/useApi';
import { useLibrary } from '../../contexts/LibraryContext';
import { api } from '../../helpers/api';
import { QuoteCard } from '../../components/QuoteCard/QuoteCard';
import { useState } from 'react';
import { Switch } from '../../components/UI/Switch/Switch';
import { SendToFriends } from '../../components/SendToFriends/SendToFriends';
import { quoteMessage } from '../../helpers/share';

/** /quotes — las citas que la comunidad ha compartido (público) */
export function CommunityQuotes() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const friends = Boolean(user) && params.get('de') === 'amigos';
  const quotes = useApi(friends ? '/catalog/quotes?friends=1' : '/catalog/quotes');
  const search = params.get('q') ?? '';
  // Cambia un parámetro de la URL sin tocar el otro (así se puede compartir /quotes?de=amigos&q=…)
  const setParam = (key, value) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true });
  const setSearch = (q) => setParam('q', q);
  const q = normalize(search.trim());
  const { reload } = useLibrary();
  const [error, setError] = useState(null);
  const change = (id, patch) => quotes.setData((list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  // Se ve al momento; si el servidor falla, se deshace
  const toggleLike = async (x) => {
    setError(null);
    change(x.id, { liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) });
    try {
      await api(`/quotes/${x.id}/like`, { method: x.liked ? 'DELETE' : 'PUT' });
    } catch (err) {
      change(x.id, { liked: x.liked, likes: x.likes });
      setError(err.message);
    }
  };
  const save = async (x) => {
    setError(null);
    try {
      await api(`/quotes/${x.id}/save`, { method: 'POST' });
      change(x.id, { saved: true });
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  if (quotes.loading) return <Loader />;
  if (quotes.error) return <p role="alert" className="text-rose">{quotes.error}</p>;
  const hideMine = Boolean(user) && params.has('sin-mias'); // "Ocultar mis citas", como en Explorar
  const visible = quotes.data
    .filter((x) => !(hideMine && x.username === user.username))
    .filter((x) => !q || [x.text, x.book_title, x.author].some((t) => normalize(t).includes(q)));

  return (
    <>
      <PageHeader title="Citas" subtitle="Lo que la comunidad ha subrayado">
        {user && <Link to="/me/quotes" className="btn-ghost">Mis citas</Link>}
      </PageHeader>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por texto, libro o autor…"
          aria-label="Buscar citas" className="field max-w-xl flex-1 max-sm:basis-full" />
        {user && (
          <div role="group" aria-label="Qué citas ver" className="flex rounded-full bg-dusk-2 p-1 ring-1 ring-line/60">
            {[[false, 'Todas'], [true, 'De mis amigos']].map(([value, label]) => (
              <button key={label} type="button" aria-pressed={friends === value} onClick={() => setParam('de', value && 'amigos')}
                className={`rounded-full px-4 py-1 text-sm transition ${friends === value ? 'bg-nebula/40 text-moon' : 'text-mist hover:text-aurora'}`}>
                {label}
              </button>
            ))}
          </div>
        )}
        {user && <Switch checked={hideMine} onChange={(on) => setParam('sin-mias', on && '1')}>Ocultar mis citas</Switch>}
      </div>
      {friends && quotes.data.length === 0 && (
        <p className="card p-6 text-mist">Tus amistades aún no han compartido citas. <Link to="/me/friends" className="text-aurora">Busca lectores</Link> o mira <button type="button" onClick={() => setParam('de', null)} className="text-aurora">todas</button>.</p>
      )}
      {!friends && quotes.data.length === 0 && (
        <p className="card p-6 text-mist">
          Aún nadie ha compartido citas. {user ? 'Marca «Compartirla con la comunidad» al guardar una.' : <><Link to="/signup" className="text-aurora">Crea tu cuenta</Link> y sé la primera persona.</>}
        </p>
      )}
      {quotes.data.length > 0 && visible.length === 0 && <p className="text-mist">{q ? <>No hay citas con «{search}».</> : 'Solo hay citas tuyas por aquí.'}</p>}
      {error && <p role="alert" className="mb-4 text-rose">{error}</p>}
      <ul className="columns-1 gap-5 md:columns-2 xl:columns-3">
        {visible.map((x) => (
          <QuoteCard key={x.id} quote={x} className="mb-5 break-inside-avoid" onLike={user && x.username !== user.username ? () => toggleLike(x) : undefined}
            meta={<Link to={`/u/${x.username}`} title={`Guardada por ${x.display_name}`} className="hover:text-aurora">@{x.username}</Link>}>
            {user && x.username !== user.username ? (
              <>
                <button type="button" onClick={() => save(x)} disabled={x.saved}
                  aria-label={x.saved ? 'Ya está en tus citas' : 'Guardar en mis citas'} title={x.saved ? 'Ya está en tus citas' : 'Guardar en mis citas'}
                  className={`rounded-full px-2.5 py-1.5 hover:bg-dusk-2 ${x.saved ? 'text-moon' : 'hover:text-moon'}`}>
                  {x.saved ? '★' : '☆'}
                </button>
              </>
            ) : null}
            <ShareQuote quote={x} className="rounded-full px-2.5 py-1.5 hover:bg-dusk-2 hover:text-aurora" />
            <SendToFriends what="esta cita" message={quoteMessage(x)} label="Enviar por mensaje" className="rounded-full px-2.5 py-1.5 hover:bg-dusk-2 hover:text-aurora">✉</SendToFriends>
            <ReportButton kind="quote" targetId={x.id} icon className="rounded-full px-2.5 py-1.5 hover:bg-rose/15" />
          </QuoteCard>
        ))}
      </ul>
    </>
  );
}
