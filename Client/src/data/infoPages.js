/**
 * Páginas del pie: slug de la URL → título y párrafos.
 * shortcut: son borradores redactados sin abogado; antes de abrir Bookfly al público conviene que los revise alguien de leyes
 */
export const INFO_PAGES = {
  normas: {
    title: 'Normas de la comunidad',
    body: [
      'Bookfly es un sitio para hablar de libros con cariño. Estas normas valen para opiniones, citas, foro y mensajes.',
      'Respeta a las demás personas: nada de insultos, acoso, discriminación ni ataques personales. Se puede discrepar de un libro sin despreciar a quien lo disfruta.',
      'Avisa de los spoilers. Si comentas el final o giros importantes, dilo en el título del hilo o al principio de tu opinión.',
      'Comparte citas breves. Una cita es un fragmento corto con su libro; no copies capítulos ni textos enteros.',
      'Nada de spam, publicidad ni enlaces a copias piratas.',
      'Si ves algo que no cumple estas normas, usa «Denunciar». Admin lo revisará y puede borrar el contenido o desactivar la cuenta.',
    ],
  },
  'preguntas-frecuentes': {
    title: 'Preguntas frecuentes',
    body: [
      '¿Cómo añado un libro? Búscalo en Explorar, abre su ficha y pulsa «Añadir a mi colección». Si no está, pídelo desde tu colección con «Pedir un libro».',
      '¿Quién ve mi biblioteca? Si tu perfil es público, cualquiera. Si no, solo tus amigos. Tus notas son siempre privadas; tus opiniones y las citas que marques como públicas las ve todo el mundo.',
      '¿Puedo borrar mi cuenta? Sí, desde Cuenta. Tendrás 3 días para arrepentirte entrando de nuevo; después se borra todo.',
      '¿Quién puede escribirme? Tú lo eliges en Cuenta › Privacidad: todo el mundo, solo tus amigos o nadie. También puedes bloquear a una persona desde su perfil.',
    ],
  },
  contacto: {
    title: 'Contacto',
    body: [
      'Para dudas, errores o propuestas, abre un hilo en el foro (categoría Off-topic) o escribe a través de loli-mariscal.vercel.app.',
      'Para denunciar contenido, usa el botón «Denunciar» que hay junto a cada opinión, cita, mensaje o perfil.',
    ],
  },
  'aviso-legal': {
    title: 'Aviso legal',
    body: [
      'Bookfly es un proyecto personal sin ánimo de lucro, gestionado por Loli Mariscal, con contacto a través de loli-mariscal.vercel.app.',
      'El contenido que publican los usuarios (opiniones, citas, mensajes del foro) es responsabilidad de quien lo escribe. Las citas se comparten como fragmentos breves con fines de comentario, citando la obra.',
      'Las portadas y sinopsis pertenecen a sus editoriales y autores y se usan solo para identificar cada libro.',
    ],
  },
  privacidad: {
    title: 'Política de privacidad',
    body: [
      'Responsable: Loli Mariscal (contacto en loli-mariscal.vercel.app).',
      'Qué datos guardamos: tu nombre visible, nombre de usuario, email, contraseña cifrada (nunca la vemos), tu biblioteca, citas, opiniones, mensajes y lo que escribes en el foro.',
      'Para qué: para que funcione tu cuenta y la comunidad. Usamos el email solo para confirmar tu cuenta, recuperar la contraseña y avisos de tu cuenta (por ejemplo, cuando Admin responde a una solicitud). No enviamos publicidad ni vendemos datos.',
      'Quién los ve: lo marcado como público (perfil, opiniones, citas públicas, foro) lo ve cualquiera. Tus notas, tu email y tus mensajes privados no. Los correos (verificar tu cuenta y recuperar la contraseña) se envían a través de un servicio de correo externo.',
      'Cuánto tiempo: mientras tengas la cuenta. Si la borras, todo se elimina a los 3 días.',
      'Tus derechos: puedes ver, corregir y borrar tus datos desde Cuenta, o pedirlo a través de loli-mariscal.vercel.app. También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).',
    ],
  },
  cookies: {
    title: 'Política de cookies',
    body: [
      'Bookfly usa una sola cookie, «bookfly_session», que es necesaria para mantener tu sesión abierta. Dura 7 días y no sirve para nada más.',
      'No usamos cookies de publicidad ni de análisis, así que no hace falta aceptar nada.',
    ],
  },
};
