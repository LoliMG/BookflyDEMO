import { useEffect, useState } from 'react';
import { Modal } from '../../../components/UI/Modal/Modal';
import { api } from '../../../helpers/api';
import { formatDate } from '../../../helpers/text';
import { useSubmit } from '../../../hooks/useSubmit';

const BADGE = { pendiente: 'text-mist', aceptada: 'text-moon', aprobada: 'text-aurora', rechazada: 'text-rose' };
const LABEL = { aceptada: 'en preparación' };

/** Pedir a Admin un libro que no está en el catálogo, y ver cómo van tus solicitudes */
export function RequestForm({ onClose }) {
  const [mine, setMine] = useState([]);
  const send = useSubmit();

  useEffect(() => {
    api('/requests').then(setMine).catch(() => {}); // la lista es un extra: si falla, el formulario sigue sirviendo
  }, []);

  const cancel = async (r) => {
    if (!window.confirm(`¿Retirar tu solicitud de «${r.title}»?`)) return;
    try {
      await api(`/requests/${r.id}`, { method: 'DELETE' });
      setMine((list) => list.filter((x) => x.id !== r.id));
    } catch (err) {
      window.alert(err.message);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    send.run(async () => {
      const request = await api('/requests', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
      setMine((list) => [request, ...list]);
      form.reset();
      return 'Enviada. Te avisaremos por correo cuando Admin la revise.';
    });
  };

  return (
    <Modal title="Pedir un libro" onClose={onClose} size="max-w-xl">
      <p className="mb-4 text-sm text-mist">¿No encuentras un libro en el catálogo? Pídelo y, cuando Admin lo añada, aparecerá en tu colección.</p>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className="label">Título *</span><input name="title" required maxLength={200} className="field" autoFocus /></label>
        <label><span className="label">Autor *</span><input name="author" required maxLength={100} className="field" /></label>
        <label><span className="label">ISBN <span className="font-normal opacity-70">(opcional)</span></span><input name="isbn" maxLength={20} className="field" /></label>
        <label className="sm:col-span-2"><span className="label">Nota para Admin <span className="font-normal opacity-70">(opcional)</span></span><textarea name="note" rows={2} maxLength={500} className="field" /></label>
        {send.error && <p role="alert" className="text-sm text-rose sm:col-span-2">{send.error}</p>}
        {typeof send.done === 'string' && <p role="status" className="text-sm text-aurora sm:col-span-2">{send.done}</p>}
        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cerrar</button>
          <button type="submit" className="btn-primary" disabled={send.busy}>Enviar solicitud</button>
        </div>
      </form>
      {mine.length > 0 && (
        <section className="mt-6 border-t border-line/50 pt-4">
          <h3 className="mb-2 text-sm tracking-[0.15em] text-mist uppercase">Mis solicitudes</h3>
          <ul className="max-h-48 space-y-2 overflow-y-auto text-sm">
            {mine.map((r) => (
              <li key={r.id} className="flex flex-wrap gap-x-2">
                <span className="font-semibold">{r.title}</span>
                <span className="text-mist">· {r.author} · {formatDate(r.created_at.slice(0, 10))}</span>
                <span className={`ml-auto ${BADGE[r.status]}`}>{LABEL[r.status] ?? r.status}</span>
                {r.status === 'pendiente' && (
                  <button type="button" onClick={() => cancel(r)} aria-label={`Retirar la solicitud de «${r.title}»`} title="Retirar" className="text-mist hover:text-rose">×</button>
                )}
                {r.reason && <span className="w-full text-mist">Motivo: {r.reason}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </Modal>
  );
}
