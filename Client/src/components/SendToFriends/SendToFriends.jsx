import { useState } from 'react';
import { Avatar } from '../Avatar/Avatar';
import { Modal } from '../UI/Modal/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../helpers/api';
import { useApi } from '../../hooks/useApi';

/** Lista de amistades con casillas para elegir a quién mandarlo (se monta al abrir el modal: entonces se pide) */
function Picker({ what, message, onClose }) {
  const friends = useApi('/friends');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { sent: [...nombres], failed: [[nombre, motivo]] }
  const list = (friends.data ?? []).filter((f) => f.status === 'aceptada');

  const send = async (e) => {
    e.preventDefault();
    const chosen = new FormData(e.currentTarget).getAll('to').map(Number);
    if (!chosen.length) return setResult({ sent: [], failed: [['', 'Elige al menos a una persona.']] });
    setBusy(true);
    const body = note.trim() ? `${note.trim()}\n\n${message}` : message;
    const sent = [];
    const failed = [];
    // Uno detrás de otro: el servidor limita los mensajes por minuto
    for (const f of list.filter((x) => chosen.includes(x.id))) {
      try {
        await api(`/messages/${f.id}`, { method: 'POST', body: { body } });
        sent.push(f.display_name);
      } catch (err) {
        failed.push([f.display_name, err.message]);
      }
    }
    setBusy(false);
    setResult({ sent, failed });
  };

  if (result?.sent.length && !result.failed.length) {
    return (
      <div className="space-y-4 text-center">
        <p role="status" className="text-aurora">✓ Enviado a {result.sent.join(', ')}.</p>
        <button type="button" className="btn-primary" onClick={onClose}>Listo</button>
      </div>
    );
  }
  return (
    <form onSubmit={send} className="space-y-4">
      {friends.status === 'loading' && <p className="text-mist">Cargando tus amistades…</p>}
      {friends.error && <p role="alert" className="text-rose">{friends.error}</p>}
      {friends.data && list.length === 0 && <p className="text-mist">Aún no tienes amistades a las que mandarlo.</p>}
      {list.length > 0 && (
        <fieldset>
          <legend className="label">¿A quién se lo mandas {what}?</legend>
          <ul className="max-h-64 space-y-1 overflow-y-auto">
            {list.map((f) => (
              <li key={f.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-nebula/15 has-checked:bg-nebula/25">
                  <input type="checkbox" name="to" value={f.id} className="size-4 accent-nebula" />
                  <Avatar user={f} className="size-8 text-sm" />
                  <span className="min-w-0 truncate">{f.display_name} <span className="text-sm text-mist">@{f.username}</span></span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}
      {list.length > 0 && (
        <label className="block">
          <span className="label">Añade algo (opcional)</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={1000} placeholder="¡Mira esto!" className="field" />
        </label>
      )}
      {result && (
        <div role="alert" className="text-sm">
          {result.sent.length > 0 && <p className="text-aurora">✓ Enviado a {result.sent.join(', ')}.</p>}
          {result.failed.map(([name, why]) => <p key={name} className="text-rose">{name && `${name}: `}{why}</p>)}
        </div>
      )}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
        {list.length > 0 && <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Enviando…' : 'Enviar'}</button>}
      </div>
    </form>
  );
}

/**
 * Botón que manda algo de Bookfly (un libro, una cita, un hilo o una publicación) por mensaje privado a tus amistades.
 * message es el texto que se envía (con formato de RichText y el enlace); children, lo que se ve en el botón.
 */
export function SendToFriends({ what, message, label = 'Enviar a mis amistades', className = '', children }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  if (!user) return null;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={label} title={label} className={className}>{children ?? label}</button>
      {open && (
        <Modal title="Enviar por mensaje" onClose={() => setOpen(false)} size="max-w-md">
          <Picker what={what} message={message} onClose={() => setOpen(false)} />
        </Modal>
      )}
    </>
  );
}

