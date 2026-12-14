/** Título de la pestaña del navegador («Mi colección · Bookfly»). React 19 lo sube solo al <head>. */
export function PageTitle({ children }) {
  return <title>{`${children} · Bookfly`}</title>;
}

/**
 * Título de página con una pequeña constelación encima, subtítulo opcional y acciones a la derecha.
 * Dentro del perfil el título principal es tu nombre: ahí las secciones van con as="h2".
 */
export function PageHeader({ title, subtitle, as: Heading = 'h1', children }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <PageTitle>{title}</PageTitle>
      <div>
        <p aria-hidden="true" className="mb-2 text-sm tracking-[0.6em] text-aurora/80">✦ · ✧ · ✦</p>
        <Heading className={`drop-shadow-[0_0_18px_rgb(255_215_122/0.35)] ${Heading === 'h1' ? 'text-4xl md:text-5xl' : 'text-3xl md:text-4xl'}`}>{title}</Heading>
        {subtitle && <p className="mt-2 font-serif text-xl text-mist italic">{subtitle}</p>}
      </div>
      {children && <div className="flex gap-3">{children}</div>}
    </header>
  );
}
