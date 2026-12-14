import { useState } from 'react';
import { Modal } from '../Modal/Modal';

/** Pide confirmación antes de una acción destructiva. onConfirm puede ser async: si falla, enseña el error. */
export function ConfirmModal({ title, message, confirmLabel = 'Borrar', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose} size="max-w-md">
      <p className="text-starlight">{message}</p>
      {error && <p role="alert" className="mt-3 text-red-400">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
        <button type="button" className="btn-danger" onClick={confirm} disabled={busy}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}
