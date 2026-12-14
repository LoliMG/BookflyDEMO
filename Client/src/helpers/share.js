/** Enlace a una página de Bookfly en el formato de los mensajes: sale como enlace que abre aquí mismo */
export const bookflyLink = (path, label) => `[${label}](${window.location.origin}${path})`;

/** Cómo va una cita en el mensaje: en bloque de cita, con su libro y el enlace */
export const quoteMessage = (q) =>
  `${q.text.trim().split('\n').map((line) => `> ${line}`).join('\n')}\n— *${q.book_title}*${q.author ? `, ${q.author}` : ''}\n${bookflyLink(`/books/${q.book_id}`, 'Ver el libro en Bookfly')}`;
