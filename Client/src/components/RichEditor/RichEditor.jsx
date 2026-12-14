import { useEffect, useMemo, useRef, useState } from 'react';

const MAX_PHOTOS = 4;

/**
 * Caja de texto con barra de formato (negrita, cursiva, subrayado, enlace, cita y spoiler) y, si photos, hasta 4 fotos.
 * Las marcas son las que entiende RichText. El textarea sigue siendo un campo normal del formulario (name="body").
 */
export function RichEditor({ photos = false, onKeyDown, className = '', ...textarea }) {
  const area = useRef(null);
  const picker = useRef(null);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState(null);
  const previews = useMemo(() => files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);
  // Al vaciarse el formulario tras enviar, también se van las fotos elegidas
  useEffect(() => {
    const form = area.current?.form;
    const clear = () => setFiles([]);
    form?.addEventListener('reset', clear);
    return () => form?.removeEventListener('reset', clear);
  }, []);

  /** Rodea la selección con las marcas; sin selección deja el cursor en medio para escribir */
  const wrap = (before, after = before) => {
    const t = area.current;
    const { selectionStart: s, selectionEnd: e } = t;
    t.setRangeText(before + t.value.slice(s, e) + after, s, e);
    t.focus();
    t.setSelectionRange(s + before.length, e + before.length);
  };
  const link = () => {
    const t = area.current;
    const { selectionStart: s, selectionEnd: e } = t;
    const label = t.value.slice(s, e) || 'texto del enlace';
    t.setRangeText(`[${label}](https://)`, s, e);
    t.focus();
    // Queda seleccionado «https://» para pegar la dirección encima
    const at = s + label.length + 3;
    t.setSelectionRange(at, at + 8);
  };
  const quote = () => {
    const t = area.current;
    const start = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1;
    const end = t.selectionEnd;
    const quoted = t.value.slice(start, end).split('\n').map((l) => `> ${l}`).join('\n');
    t.setRangeText(quoted, start, end);
    t.focus();
    t.setSelectionRange(start + quoted.length, start + quoted.length);
  };

  const keys = (e) => {
    const action = (e.ctrlKey || e.metaKey) && { b: () => wrap('**'), i: () => wrap('*'), u: () => wrap('__'), k: link }[e.key.toLowerCase()];
    if (action) {
      e.preventDefault();
      action();
    } else onKeyDown?.(e);
  };

  const pick = (e) => {
    const chosen = [...e.target.files];
    setError(chosen.length > MAX_PHOTOS ? `Como mucho ${MAX_PHOTOS} fotos.` : null);
    if (chosen.length > MAX_PHOTOS) e.target.value = '';
    setFiles(chosen.length > MAX_PHOTOS ? [] : chosen);
  };
  const clearPhotos = () => {
    picker.current.value = '';
    setFiles([]);
  };

  const tool = 'grid size-10 place-items-center rounded-lg text-mist transition hover:bg-nebula/20 hover:text-starlight';
  return (
    <div className={`grid gap-1 ${className}`}>
      <div role="toolbar" aria-label="Formato" className="flex flex-wrap items-center gap-0.5">
        <button type="button" className={`${tool} font-bold`} onClick={() => wrap('**')} aria-label="Negrita" title="Negrita (Ctrl+B)">B</button>
        <button type="button" className={`${tool} font-serif italic`} onClick={() => wrap('*')} aria-label="Cursiva" title="Cursiva (Ctrl+I)">I</button>
        <button type="button" className={`${tool} underline`} onClick={() => wrap('__')} aria-label="Subrayado" title="Subrayado (Ctrl+U)">U</button>
        <button type="button" className={tool} onClick={link} aria-label="Enlace" title="Enlace (Ctrl+K)">🔗</button>
        <button type="button" className={`${tool} font-serif text-xl`} onClick={quote} aria-label="Cita" title="Cita">❝</button>
        <button type="button" className={tool} onClick={() => wrap('||')} aria-label="Spoiler" title="Spoiler: se ve borroso hasta que lo pulsan">🙈</button>
        {photos && (
          <>
            <button type="button" className={tool} onClick={() => picker.current.click()} aria-label="Añadir fotos" title={`Añadir fotos (hasta ${MAX_PHOTOS})`}>📷</button>
            <input ref={picker} type="file" name="images" multiple accept="image/jpeg,image/png,image/webp" onChange={pick} className="hidden" />
          </>
        )}
      </div>
      <textarea ref={area} name="body" className="field" onKeyDown={keys} {...textarea} />
      {previews.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {previews.map((p) => <img key={p.url} src={p.url} alt={p.name} className="size-16 rounded-lg object-cover" />)}
          <button type="button" onClick={clearPhotos} className="text-xs text-mist hover:text-rose">Quitar fotos</button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-rose">{error}</p>}
    </div>
  );
}
