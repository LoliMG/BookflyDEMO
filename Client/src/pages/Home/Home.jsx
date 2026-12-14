import { Link } from 'react-router';
import { BookCover } from '../../components/BookCover/BookCover';
import { CoverTile } from '../../components/CoverTile/CoverTile';
import { useAuth } from '../../contexts/AuthContext';
import { useLibrary } from '../../contexts/LibraryContext';
import { useCatalog } from '../../hooks/useCatalog';
import { useApi } from '../../hooks/useApi';
import { ThreadList } from '../Forum/Forum';
import { WallList } from '../../components/Wall/Wall';

// Inclinación de cada portada del abanico, de izquierda a derecha
const FAN = [-12, -6, 0, 6, 12];

const STEPS = [
  ['I', 'Busca y añade', 'Encuentra el libro en el catálogo o pide que lo añadamos.'],
  ['II', 'Ordena a tu manera', 'Estados, estanterías, valoraciones y tus citas.'],
  ['III', 'Comparte', 'Opiniones, foro y mensajes con otros lectores.'],
];

const dayOfYear = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86_400_000);

/** Lo último que han publicado tus amistades (y tú) en sus muros */
function FriendsFeed() {
  const feed = useApi('/wall/feed');
  return (
    <Section title="Novedades de tus amistades" link={<Link to="/me/wall" className="text-sm text-mist hover:text-aurora">Escribir en mi muro →</Link>}>
      <div className="mx-auto max-w-2xl">
        <WallList result={feed} showAuthor empty="Aún no hay novedades. Escribe en tu muro o haz amistades en Explorar ✦" />
      </div>
    </Section>
  );
}

function Section({ title, link, children }) {
  return (
    <section aria-label={title} className="pt-4 pb-12">
      <Divider className="mb-10" />
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="text-xl tracking-[0.16em] uppercase">{title}</h2>
        {link}
      </div>
      {children}
    </section>
  );
}

/** Página de inicio pública: qué es Bookfly, libros, la cita del día y cómo funciona */
/** Línea dorada que se desvanece a los lados, con una estrella en medio */
function Divider({ className = '' }) {
  return (
    <div aria-hidden="true" className={`mx-auto flex max-w-3xl items-center gap-3 text-sm text-moon/70 ${className}`}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-moon/40" />✦<span className="h-px flex-1 bg-gradient-to-l from-transparent to-moon/40" />
    </div>
  );
}

/** Constelación decorativa para los laterales: estrellas unidas por líneas finas que titilan a destiempo */
function Constellation({ className = '' }) {
  const stars = [[12, 40, 1.6], [48, 22, 2.4], [86, 46, 1.4], [120, 30, 2], [150, 70, 1.6], [104, 96, 2.6], [58, 84, 1.4], [26, 120, 2]];
  return (
    <svg aria-hidden="true" viewBox="0 0 170 140" className={`pointer-events-none text-aurora ${className}`}>
      <polyline points={stars.slice(0, 5).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="0.6" strokeDasharray="2 3" />
      <polyline points={[stars[3], stars[5], stars[6], stars[7]].map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.6" strokeDasharray="2 3" />
      {stars.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} className={`animate-twinkle ${i % 3 === 0 ? 'fill-moon' : 'fill-starlight'}`} style={{ animationDelay: `${-i * 0.8}s` }} />
      ))}
    </svg>
  );
}

export function Home() {
  const { user } = useAuth();
  const { quotes: myQuotes } = useLibrary(); // vacío sin sesión
  const publicQuotes = useApi('/catalog/quotes').data ?? [];
  const threads = useApi('/forum/latest?limit=3').data ?? [];
  const { books } = useCatalog();
  // Mejor media primero; a igual media, el que tienen más lectores
  const best = books.filter((b) => b.rating).sort((a, b) => b.rating - a.rating || b.readers - a.readers);
  const authorCount = new Set(books.map((b) => b.author_id)).size;
  const cta = user ? { to: '/me', text: 'Ir a mi biblioteca' } : { to: '/signup', text: 'Crear mi biblioteca' };
  const fan = best.slice(6).filter((b) => b.cover).slice(0, FAN.length); // los 6 primeros ya salen en "mejor valorados"
  const latest = [...books].sort((a, b) => b.id - a.id).slice(0, 3);
  // La cita del día sale de las que comparte la comunidad; si aún no hay ninguna, de las tuyas
  const quotes = publicQuotes.length ? publicQuotes : myQuotes;
  const quote = quotes.length ? quotes[dayOfYear() % quotes.length] : null; // la misma durante todo el día

  return (
    <>
      <section className="relative -mt-8 overflow-x-clip pt-14 pb-16 text-center md:-mt-12">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(ellipse_at_50%_0%,rgb(139_124_255/0.35),transparent_65%)]" />
        <p aria-hidden="true" className="text-sm tracking-[0.6em] pl-[0.6em] text-moon/80">✦ · ✦</p>
        <h1 className="mx-auto mt-5 max-w-2xl text-4xl leading-tight tracking-[0.12em] drop-shadow-[0_0_18px_rgb(255_215_122/0.35)] md:text-5xl">
          Tu biblioteca bajo las estrellas
        </h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-mist">
          Guarda lo que lees, subraya tus citas favoritas y descubre qué están leyendo otros lectores.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to={cta.to} className="btn-primary">{cta.text}</Link>
          <Link to="/explore" className="btn-ghost">Explorar el catálogo</Link>
        </div>

        {fan.length > 0 && (
          <div aria-hidden="true" className="group mt-12 flex items-end justify-center">
            {fan.map((book, i) => (
              <div
                key={book.id}
                className={`-mx-2 origin-bottom transition duration-500 group-hover:-translate-y-2 pointer-fine:hover:z-20 pointer-fine:hover:scale-110 ${i === 2 ? 'z-10 w-32 md:w-40' : 'w-24 md:w-32'}`}
                style={{ rotate: `${FAN[i]}deg`, translate: `0 ${Math.abs(FAN[i])}px` }}
              >
                <BookCover book={book} className={`shadow-xl shadow-night ring-1 ring-line ${i === 2 ? 'shadow-[0_0_40px_rgb(255_215_122/0.35)]' : ''}`} />
              </div>
            ))}
          </div>
        )}
      </section>

      {user && <FriendsFeed />}

      {best.length > 0 && (
        <Section title="Los mejor valorados" link={<Link to="/explore" className="text-sm text-mist hover:text-aurora">Ver catálogo →</Link>}>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {best.slice(0, 6).map((book) => (
              <li key={book.id} className="aspect-[2/3]">
                <CoverTile book={book} className="h-full" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {quote && (
        <section aria-label="Cita del día" className="relative isolate py-14 text-center">
          {/* Halo ovalado que se funde por todos los lados (antes era una franja que se cortaba en línea recta) */}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_70%_at_50%_50%,rgb(139_124_255/0.16),transparent_70%)]" />
          <Divider />
          <Constellation className="absolute top-1/2 left-0 hidden w-40 -translate-y-1/2 md:block xl:w-52" />
          <Constellation className="absolute top-1/2 right-0 hidden w-40 -translate-y-1/2 -scale-x-100 md:block xl:w-52" />
          <p className="mt-8 mb-4 text-xs tracking-[0.25em] text-moon uppercase">Cita del día</p>
          <blockquote className="mx-auto max-w-2xl font-quote text-xl leading-relaxed text-starlight md:text-2xl">«{quote.text.trim()}»</blockquote>
          <p className="mt-4 text-sm text-mist">
            <Link to={`/books/${quote.book_id}`} className="hover:text-aurora">{quote.book_title}</Link>
            {quote.username && <> · guardada por <Link to={`/u/${quote.username}`} className="hover:text-aurora">{quote.display_name}</Link></>}
          </p>
          <Link to="/quotes" className="mt-2 inline-block text-xs text-aurora hover:text-moon">Más citas →</Link>
        </section>
      )}

      <Section title="Cómo funciona">
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map(([n, title, text]) => (
            <li key={n} className="card card-glow p-6">
              <p aria-hidden="true" className="font-display text-2xl text-moon">{n}</p>
              <h3 className="mt-2 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-mist">{text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Divider className="mt-4" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 pt-14 pb-12 md:grid-cols-[1.4fr_1fr]">
        <section aria-label="En el foro">
          <h2 className="mb-6 text-xl tracking-[0.16em] uppercase">En el foro</h2>
          <ThreadList threads={threads} empty="Recomendaciones, sagas, club de lectura… El foro está esperando su primer hilo." />
          <Link to="/forum" className="mt-3 block text-sm text-aurora hover:text-moon">Ir al foro →</Link>
        </section>
        <section aria-label="Recién llegados" className="max-md:mt-12">
          <h2 className="mb-6 text-xl tracking-[0.16em] uppercase">Recién llegados</h2>
          <ul className="grid grid-cols-3 gap-3">
            {latest.map((book) => (
              <li key={book.id} className="aspect-[2/3]"><CoverTile book={book} className="h-full" /></li>
            ))}
          </ul>
        </section>
      </div>

      <Divider />
      <section className="py-16 text-center">
        <h2 className="text-2xl tracking-[0.1em] uppercase">{user ? '¿Seguimos leyendo?' : '¿Empezamos?'}</h2>
        <p className="mt-2 text-mist">{books.length} libros · {authorCount} autores en el catálogo</p>
        <Link to={cta.to} className="btn-primary mt-6">{cta.text}</Link>
      </section>
    </>
  );
}
