import { useState } from 'react';

/**
 * Comparte una cita fuera de Bookfly: el menú de compartir del sistema (móvil, Windows, Mac)
 * o, si el navegador no lo tiene, la copia al portapapeles con el enlace al libro.
 */
export function ShareQuote({ quote, className = '' }) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/books/${quote.book_id}`;
  const text = `«${quote.text.trim()}»\n— ${quote.book_title}${quote.author ? `, ${quote.author}` : ''}`;

  const share = async () => {
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ title: quote.book_title, text, url });
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      // Cerrar el menú de compartir sin elegir nada no es un error; si falla de verdad, se copia
      if (err.name !== 'AbortError') await navigator.clipboard.writeText(`${text}\n${url}`).then(() => setCopied(true), () => {});
    }
  };

  return (
    <>
    <button type="button" onClick={share} aria-label="Compartir cita" title="Compartir" className={className}>
      <span aria-hidden="true">↗</span>
    </button>
    {/* Aviso abajo de la pantalla; visible: se ve aunque el botón esté en un menú que ya se cerró */}
    <span role="status" className={copied ? 'visible fixed bottom-6 max-lg:bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-dusk-2 px-4 py-2 text-sm text-starlight shadow-lg ring-1 shadow-night ring-nebula/70' : 'sr-only'}>
      {copied ? '✓ Cita copiada con el enlace al libro' : ''}
    </span>
    </>
  );
}
