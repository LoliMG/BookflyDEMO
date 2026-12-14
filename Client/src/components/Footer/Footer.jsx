import { Link } from 'react-router';
import { INFO_PAGES } from '../../data/infoPages';

const COLUMNS = [
  { title: 'Comunidad', slugs: ['normas', 'preguntas-frecuentes', 'contacto'] },
  { title: 'Legal', slugs: ['aviso-legal', 'privacidad', 'cookies'] },
];

/** Pie: adorno, frase de Bookfly, enlaces de comunidad y legales, y "volver arriba" */
export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-7xl px-4 pt-6 pb-8 md:px-8">
      <div aria-hidden="true" className="mb-8 flex items-center justify-center gap-4 text-moon">
        <span className="h-px w-24 bg-gradient-to-r from-transparent to-moon/60" />
        ✦
        <span className="h-px w-24 bg-gradient-to-l from-transparent to-moon/60" />
      </div>

      <div className="grid gap-8 text-center sm:grid-cols-[1.4fr_1fr_1fr] sm:text-left">
        <div>
          <p className="font-display text-sm tracking-[0.3em] text-starlight/90 uppercase">Bookfly</p>
          <p className="mt-2 text-sm text-mist">Tu biblioteca bajo las estrellas, y lectores con quien compartirla.</p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="mb-2 text-xs tracking-[0.2em] text-moon uppercase">{col.title}</p>
            <ul className="space-y-1.5">
              {col.slugs.map((slug) => (
                <li key={slug}><Link to={`/info/${slug}`} className="text-sm text-mist transition hover:text-aurora pointer-coarse:inline-block pointer-coarse:py-1.5">{INFO_PAGES[slug].title}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-line/60 pt-4 text-xs text-mist">
        <p>© {new Date().getFullYear()} Bookfly</p>
        <button
          type="button"
          // Sin animación si la persona ha pedido menos movimiento en su sistema
          onClick={() => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
          className="cursor-pointer tracking-widest uppercase transition hover:text-aurora pointer-coarse:py-2"
        >
          ↑ Volver arriba
        </button>
      </div>
    </footer>
  );
}
