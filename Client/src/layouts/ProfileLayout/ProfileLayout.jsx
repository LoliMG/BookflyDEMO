import { NavLink, Outlet, useLocation } from 'react-router';
import { PageTitle } from '../../components/PageHeader/PageHeader';
import { Avatar } from '../../components/Avatar/Avatar';
import { useLibrary } from '../../contexts/LibraryContext';
import { useAuth } from '../../contexts/AuthContext';
import { plural } from '../../helpers/text';

const TABS = [
  { to: '/me', label: 'Colección' },
  { to: '/me/wall', label: 'Muro' },
  { to: '/me/authors', label: 'Autores' },
  { to: '/me/quotes', label: 'Citas' },
  { to: '/me/stats', label: 'Estadísticas' },
  { to: '/me/wishlist', label: 'Lista de deseos' },
];

// Páginas de Comunidad: viven bajo /me pero no tienen pestaña (se llega desde el menú del avatar)
const COMMUNITY = { threads: 'Mis hilos del foro', friends: 'Amigos' };
const NO_HEADER = { wishlist: 'Lista de deseos', wall: 'Mi muro' }; // pestañas sin PageHeader propio: solo el título de la pestaña del navegador

/** Cabecera del perfil centrada (como la de autor) y pestañas con las secciones de la biblioteca */
export function ProfileLayout() {
  const { user } = useAuth();
  const { books } = useLibrary();
  const { pathname } = useLocation();
  const section = pathname.split('/')[2];
  const community = COMMUNITY[section];

  return (
    <>
      {/* En el móvil la cabecera se encoge a una fila para que el contenido se vea sin bajar */}
      <header className="mb-8 text-center max-sm:mb-4 max-sm:flex max-sm:items-center max-sm:gap-3 max-sm:text-left">
        <p aria-hidden="true" className="text-sm tracking-[0.6em] pl-[0.6em] text-moon/80 max-sm:hidden">✦ · ✦</p>
        <Avatar user={user} className="mx-auto mt-4 size-20 text-3xl max-sm:mx-0 max-sm:mt-0 max-sm:size-11 max-sm:text-lg" />
        <div>
          <h1 className="mt-4 text-3xl tracking-[0.14em] uppercase max-sm:mt-0 max-sm:text-lg">{user.display_name}</h1>
          <p className="mt-1 text-sm text-mist max-sm:mt-0">@{user.username} · {plural(books.length, 'libro', 'libros')}</p>
        </div>
        {user.bio && <p className="mx-auto mt-3 max-w-md text-starlight/85 max-sm:hidden">{user.bio}</p>}
      </header>

      {(community || NO_HEADER[section]) && <PageTitle>{community || NO_HEADER[section]}</PageTitle>}
      {/* En el móvil y la tablet, rejilla de 3 × 2 en vez de una fila que se desplaza */}
      <nav aria-label="Mi biblioteca" className="mb-10 grid grid-cols-3 border-b border-line/60 max-sm:mb-6 md:flex md:justify-center md:gap-1">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/me'}
            className={({ isActive }) =>
              `border-b-2 px-1 py-2.5 text-center text-sm md:px-4 font-semibold tracking-wide transition ${
                isActive ? 'border-moon text-moon' : 'border-transparent text-mist hover:text-aurora'
              }`}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      {community && <h2 className="mb-6 text-center text-xl tracking-[0.16em] uppercase">{community}</h2>}
      <Outlet />
    </>
  );
}
