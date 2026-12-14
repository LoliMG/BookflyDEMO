import { useEffect, useRef } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { Avatar } from '../../components/Avatar/Avatar';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ReportButton } from '../../components/ReportButton/ReportButton';
import { Loader } from '../../components/UI/Loader/Loader';
import { useAuth } from '../../contexts/AuthContext';
import { api, readForm } from '../../helpers/api';
import { useApi } from '../../hooks/useApi';
import { useSubmit } from '../../hooks/useSubmit';
import { RichEditor } from '../../components/RichEditor/RichEditor';
import { RichText } from '../../components/RichText/RichText';
import { plainText } from '../../helpers/text';

const time = (iso) => new Date(iso).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** La conversación con una persona y la caja para escribir */
function Conversation({ otherId, person, onSent }) {
  const { user } = useAuth();
  const messages = useApi(`/messages/${otherId}`);
  const send = useSubmit();
  const end = useRef(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' }); // con llaves: scrollIntoView puede devolver una promesa y React la tomaría por la limpieza
  }, [messages.data]);
  const loaded = !messages.loading;
  useEffect(() => {
    if (loaded) onSent(); // al abrirla sus mensajes pasan a leídos: la bandeja se actualiza
  }, [loaded, onSent]);

  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    send.run(async () => {
      const message = await api(`/messages/${otherId}`, { method: 'POST', body: readForm(form) });
      messages.setData((list) => [...list, message]);
      form.reset();
      onSent();
    });
  };

  const removeMine = async (m) => {
    if (!window.confirm('¿Borrar este mensaje? Desaparece también para la otra persona.')) return;
    try {
      await api(`/messages/sent/${m.id}`, { method: 'DELETE' });
      messages.setData((list) => list.filter((x) => x.id !== m.id));
      onSent();
    } catch (err) {
      window.alert(err.message);
    }
  };

  if (messages.loading) return <Loader />;
  return (
    <div className="card flex h-[65vh] flex-col">
      <header className="flex items-center gap-3 border-b border-line/50 p-4">
        {person ? (
          <>
            <Avatar user={person} className="size-9 text-base" />
            <Link to={`/u/${person.username}`} className="font-semibold hover:text-aurora">{person.display_name}</Link>
          </>
        ) : <span className="text-mist">Conversación nueva</span>}
      </header>
      <ol className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {messages.data?.length === 0 && <li className="text-center text-sm text-mist">Aún no os habéis escrito. ¡Saluda!</li>}
        {messages.data?.map((m) => {
          const mine = m.sender_id === user.id;
          return (
            <li key={m.id} className={`group flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
              <RichText text={m.body} images={m.images} className={`max-w-[80%] rounded-2xl px-4 py-2 border ${mine ? 'border-nebula/70 bg-nebula/45' : 'border-mist/25 bg-line'}`} />
              <span className="mt-1 flex gap-2 text-xs text-mist">
                {time(m.created_at)}{mine && m.read_at && ' · leído'}
                {!mine && <ReportButton kind="message" targetId={m.id} icon className="rounded-full px-1.5 py-0.5 text-base leading-none transition hover:bg-rose/15 pointer-fine:opacity-0 group-hover:opacity-100 focus:opacity-100" />}
                {mine && (
                  <button type="button" onClick={() => removeMine(m)} aria-label="Borrar mensaje" title="Borrar"
                    className="hover:text-rose pointer-fine:opacity-0 group-hover:opacity-100 focus:opacity-100">🗑</button>
                )}
              </span>
            </li>
          );
        })}
        <li ref={end} aria-hidden="true" />
      </ol>
      <form onSubmit={submit} className="flex flex-col gap-2 border-t border-line/50 p-3 sm:flex-row sm:items-end">
        <RichEditor photos className="flex-1" maxLength={5000} rows={1} aria-label="Mensaje" placeholder="Escribe un mensaje…" title="Intro envía · Mayús+Intro, nueva línea"
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), e.currentTarget.form.requestSubmit())} />
        <button type="submit" className="btn-primary self-end" disabled={send.busy}>Enviar</button>
      </form>
      {send.error && <p role="alert" className="px-4 pb-3 text-sm text-rose">{send.error}</p>}
    </div>
  );
}

/** /me/messages y /me/messages/:userId — bandeja a la izquierda, conversación a la derecha */
export function Messages() {
  const { userId } = useParams();
  const inbox = useApi('/messages');
  // Si llegas desde un perfil y aún no hay conversación, no sale en la bandeja: se busca su nombre aparte
  const { state } = useLocation();
  const known = inbox.data?.find((c) => c.id === Number(userId)) ?? state?.person;

  return (
    <>
    <PageHeader title="Mensajes" />
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[18rem_minmax(0,1fr)]">
      <nav aria-label="Conversaciones" className={userId ? 'hidden md:block' : ''}>
        {inbox.loading && <Loader />}
        {inbox.error && <p role="alert" className="text-rose">{inbox.error}</p>}
        {inbox.data?.length === 0 && <p className="card p-5 text-sm text-mist">No tienes mensajes. Escribe a alguien desde su perfil o desde <Link to="/me/friends" className="text-aurora">Amigos</Link>.</p>}
        <ul className="space-y-1">
          {inbox.data?.map((c) => (
            <li key={c.id}>
              <Link to={`/me/messages/${c.id}`} aria-current={c.id === Number(userId) ? 'page' : undefined}
                className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-nebula/15 aria-[current=page]:bg-nebula/25">
                <Avatar user={c} className="size-10 text-base" />
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-2"><span className="truncate font-semibold">{c.display_name}</span>
                    {c.unread > 0 && <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-rose px-1.5 text-xs leading-none font-bold tabular-nums text-night">{c.unread}</span>}</span>
                  <span className="block truncate text-sm text-mist">{c.last_mine ? 'Tú: ' : ''}{plainText(c.last_body)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {userId ? (
        <div>
          <Link to="/me/messages" className="mb-3 inline-block text-sm text-mist md:hidden">← Conversaciones</Link>
          <Conversation key={userId} otherId={userId} person={known} onSent={inbox.reload} />
        </div>
      ) : <p className="hidden self-center text-center text-mist md:block">Elige una conversación.</p>}
    </div>
    </>
  );
}
