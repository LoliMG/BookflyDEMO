import { useState } from 'react';
import { Link } from 'react-router';
import { uploadUrl } from '../../helpers/api';

/*
 * Formato del foro y los mensajes (lo escribe la barra de RichEditor):
 *   **negrita**  *cursiva*  __subrayado__  ||spoiler||  [texto](https://…)  y las líneas que empiezan por «> » son una cita.
 * Se pinta con elementos de React, nunca como HTML: lo que escriba alguien no puede meter código en la página.
 * Los enlaces solo pueden ser http(s); las URL sueltas también se enlazan.
 */
const INLINE = /\|\|(.+?)\|\||\*\*(.+?)\*\*|__(.+?)__|\*(\S(?:.*?\S)?)\*|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<]*[^\s<.,;:!?)\]»"'])/g;

/** Texto oculto (borroso) hasta que se pulsa; luego se queda a la vista */
function Spoiler({ children }) {
  const [open, setOpen] = useState(false);
  if (open) return <span className="rounded bg-dusk-2/70 px-0.5">{children}</span>;
  return (
    <button type="button" onClick={() => setOpen(true)} title="Spoiler: pulsa para verlo"
      className="cursor-pointer rounded bg-dusk-2 px-1 align-baseline">
      <span className="sr-only">Spoiler oculto, pulsa para verlo</span>
      <span aria-hidden="true" className="blur-[5px] select-none">{children}</span>
    </button>
  );
}

function inline(text, key = 'i') {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const [, spoiler, bold, under, italic, label, href, bare] = m;
    const k = `${key}-${m.index}`;
    out.push(text.slice(last, m.index));
    if (spoiler) out.push(<Spoiler key={k}>{inline(spoiler, k)}</Spoiler>);
    else if (bold) out.push(<strong key={k}>{inline(bold, k)}</strong>);
    else if (under) out.push(<u key={k}>{inline(under, k)}</u>);
    else if (italic) out.push(<em key={k}>{inline(italic, k)}</em>);
    else {
      const url = href ?? bare;
      // Los enlaces a Bookfly (p. ej. un libro enviado por mensaje) se abren aquí mismo; los de fuera, en otra pestaña
      const own = url.startsWith(`${window.location.origin}/`);
      out.push(own
        ? <Link key={k} to={url.slice(window.location.origin.length)} className="break-words text-aurora underline">{label ?? bare}</Link>
        : <a key={k} href={url} target="_blank" rel="noopener noreferrer nofollow ugc" className="break-words text-aurora underline">{label ?? bare}</a>);
    }
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

/** Agrupa las líneas: las seguidas que empiezan por «>» forman una cita, el resto son párrafos */
function blocks(text) {
  const list = [];
  for (const line of text.split(/\r?\n/)) {
    const quote = /^>\s?/.test(line);
    const prev = list.at(-1);
    if (prev?.quote === quote) prev.lines.push(quote ? line.replace(/^>\s?/, '') : line);
    else list.push({ quote, lines: [quote ? line.replace(/^>\s?/, '') : line] });
  }
  return list;
}

/** Un mensaje del foro o privado: su texto con formato y sus fotos (se abren a tamaño completo) */
export function RichText({ text, images, className = '' }) {
  return (
    <div className={`space-y-2 break-words ${className}`}>
      {text && blocks(text).map((b, i) => (b.quote ? (
        <blockquote key={i} className="border-l-2 border-moon/60 pl-3 whitespace-pre-line text-starlight/75 italic">{inline(b.lines.join('\n'), `q${i}`)}</blockquote>
      ) : <p key={i} className="whitespace-pre-line">{inline(b.lines.join('\n'), `p${i}`)}</p>))}
      {images?.length > 0 && (
        <div className={`grid max-w-md gap-2 ${images.length > 1 ? 'grid-cols-2' : ''}`}>
          {images.map((name, i) => (
            <a key={name} href={uploadUrl(name)} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg">
              <img src={uploadUrl(name)} alt={`Foto ${i + 1} de ${images.length}`} loading="lazy"
                className={`w-full object-cover transition hover:opacity-90 ${images.length > 1 ? 'aspect-square' : 'max-h-96'}`} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
