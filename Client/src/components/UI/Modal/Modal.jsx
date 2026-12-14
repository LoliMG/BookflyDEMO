import { useEffect, useRef } from 'react';

/**
 * Ventana modal con el <dialog> nativo del navegador: ya cierra con Esc, bloquea el fondo y lleva el foco dentro.
 * Se monta abierta; el padre la quita con onClose (Esc, botón × o clic fuera).
 */
export function Modal({ title, onClose, children, size = 'max-w-lg' }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onClose={onClose} // visible: se ve aunque esté dentro de algo oculto (el menú ⋯ de las citas)
      onClick={(e) => e.target === ref.current && ref.current.close()} // clic en el fondo oscuro
      className={`visible m-auto w-[calc(100%-2rem)] ${size} glass rounded-2xl p-0 text-starlight shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm`}
    >
      <div className="p-6">
        <header className="mb-5 flex items-start justify-between gap-4">
          <h2 id="modal-title" className="text-2xl">{title}</h2>
          <button type="button" aria-label="Cerrar" onClick={() => ref.current.close()} className="text-2xl leading-none text-mist hover:text-aurora">
            ×
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
