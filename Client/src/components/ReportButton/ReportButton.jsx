import { useState } from 'react';
import { Modal } from '../UI/Modal/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../helpers/api';
import { useSubmit } from '../../hooks/useSubmit';

/** Botón discreto "Denunciar" que abre un formulario con el motivo. Solo con sesión. icon: una ! roja en un círculo (para menús de iconos). */
export function ReportButton({ kind, targetId, bookId, label = 'Denunciar', icon = false, className = '' }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const send = useSubmit();
  if (!user) return null;

  const submit = (e) => {
    e.preventDefault();
    const reason = new FormData(e.currentTarget).get('reason');
    send.run(async () => (await api('/reports', { method: 'POST', body: { kind, target_id: targetId, book_id: bookId, reason } })).message);
  };

  return (
    <>
      {icon ? (
        <button type="button" onClick={() => setOpen(true)} aria-label={label} title={label} className={className}>
          <span aria-hidden="true" className="inline-flex size-[1.1em] items-center justify-center rounded-full border-[1.5px] border-rose text-[0.7em] leading-none font-black text-rose">!</span>
        </button>
      ) : <button type="button" onClick={() => setOpen(true)} className={`text-xs text-mist hover:text-rose ${className}`}>{label}</button>}
      {open && (
        <Modal title="Denunciar" onClose={() => setOpen(false)} size="max-w-md">
          {typeof send.done === 'string' ? (
            <p role="status" className="text-aurora">{send.done}</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <label className="block">
                <span className="label">¿Qué pasa?</span>
                <textarea name="reason" required maxLength={500} rows={3} className="field" placeholder="Spoiler sin avisar, insultos, spam…" autoFocus />
              </label>
              {send.error && <p role="alert" className="text-sm text-rose">{send.error}</p>}
              <div className="flex justify-end gap-3">
                <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={send.busy}>Enviar</button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
