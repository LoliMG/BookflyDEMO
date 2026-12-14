// Demo sin servidor: las respuestas salen de src/demo y las portadas de public/covers
export const DEMO = import.meta.env.VITE_DEMO_MODE === 'true';
export const DEMO_NOTICE = 'bookfly:demo-notice'; // evento del aviso «solo lectura» (lo enseña DemoBanner)
const BASE = DEMO ? '' : import.meta.env.VITE_API_URL || 'http://localhost:4000';
/** Entrar con Google es una navegación completa (Google → servidor → web), no una petición */
export const GOOGLE_LOGIN_URL = `${BASE}/api/auth/google`;

/** URL de una portada guardada en el Server, o null si el libro no tiene */
export const coverUrl = (cover) => (cover ? `${BASE}/covers/${encodeURIComponent(cover)}` : null);
/** URL de una foto del foro o de un mensaje */
export const uploadUrl = (name) => `${BASE}/uploads/${encodeURIComponent(name)}`;

/**
 * Llama a la API. body puede ser un objeto (se envía como JSON) o un FormData (para subir archivos).
 * Si el servidor responde con error, lanza un Error con su mensaje (para enseñarlo en pantalla) y su status.
 */
export async function api(path, { method = 'GET', body } = {}) {
  if (DEMO) return (await import('../demo/demoApi')).demoApi(path, { method });
  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      credentials: 'include', // manda la cookie de la sesión
      headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error('No se puede conectar con el servidor. ¿Está arrancado?');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.message || `Error ${res.status}`), { status: res.status });
  return data;
}

/** FormData de un formulario con RichEditor, sin la entrada de fotos vacía (si no, el servidor la vería como un archivo) */
export function readForm(form) {
  const data = new FormData(form);
  if (!data.get('images')?.size) data.delete('images');
  return data;
}
