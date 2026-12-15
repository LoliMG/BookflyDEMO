import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { UserMenu } from '../UserMenu/UserMenu';
import { NavSearch } from '../NavSearch/NavSearch';
import { useAuth } from '../../contexts/AuthContext';
import { useApi } from '../../hooks/useApi';
import { api } from '../../helpers/api';
import { Icon, IconButton } from '../UI/IconButton/IconButton';

const LINKS = [
  { to: '/', label: 'Inicio', icon: 'home' },
  { to: '/explore', label: 'Explorar', icon: 'compass' },
  { to: '/authors', label: 'Autores' },
  { to: '/forum', label: 'Foro', icon: 'chat' },
  { to: '/quotes', label: 'Citas' },
];

/** Barra superior fija: luna + nombre, secciones, búsqueda, mensajes, avisos y avatar. Dentro de /admin lleva la franja rosa. */
/**
 * Fase de la luna de hoy (0 = nueva, 0,5 = llena) a partir de una luna nueva conocida y el mes lunar de 29,53 días.
 * shift: cuánto se aparta la sombra (negativo: creciente, la luz a la derecha). Nunca se tapa del todo, para que el logo se vea.
 */
const MOON = (() => {
  const phase = (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853) % 1 + 1) % 1;
  const shift = phase < 0.5 ? -Math.max(8, phase * 2 * 36) : Math.max(8, (1 - phase) * 2 * 36);
  const names = ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Luna gibosa creciente', 'Luna llena', 'Luna gibosa menguante', 'Cuarto menguante', 'Luna menguante'];
  return { shift: Math.round(shift), name: `${names[Math.round(phase * 8) % 8]} hoy` };
})();

export function TopNav() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const inAdmin = pathname.startsWith('/admin');
  const active = user && !user.deletes_at;
  // Los avisos se piden al cambiar de página, cada minuto con la pestaña a la vista y al volver a ella
  // shortcut: hasta un minuto de retraso; si hiciera falta al instante, WebSocket
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const refresh = () => document.visibilityState === 'visible' && setTick((t) => t + 1);
    const timer = setInterval(refresh, 60 * 1000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const refresh = `${pathname}|${tick}`;
  const unread = useApi(active ? '/messages/unread' : null, refresh).data?.unread ?? 0;
  const pending = useApi(active && user.role === 'admin' ? '/admin/summary' : null, refresh).data;
  const adminCount = pending ? pending.requests + pending.reports : 0;
  const newBooks = useApi(active ? '/account/new-books' : null, refresh).data ?? [];
  const followed = useApi(active ? '/forum/following/unread' : null, refresh).data ?? [];
  const friendRequests = (useApi(active ? '/friends' : null, refresh).data ?? []).filter((f) => f.status === 'pendiente' && !f.sent_by_me).length;
  // Lo que pide atención, con enlace a donde se resuelve
  const notices = [
    friendRequests > 0 && ['/me/friends', `${friendRequests} ${friendRequests === 1 ? 'solicitud' : 'solicitudes'} de amistad`],
    pending?.requests > 0 && ['/admin/requests', `${pending.requests} ${pending.requests === 1 ? 'libro pedido' : 'libros pedidos'} para el catálogo`],
    pending?.reports > 0 && ['/admin/reports', `${pending.reports} ${pending.reports === 1 ? 'denuncia' : 'denuncias'} por revisar`],
    ...followed.map((t) => [`/forum/threads/${t.id}`, <>{t.new_posts === 1 ? 'Nueva respuesta' : `${t.new_posts} respuestas nuevas`} en <em>{t.title}</em></>]),
    ...newBooks.map((b) => [`/books/${b.id}`, <>Nuevo en {b.genre}: <em>{b.title}</em></>]),
  ].filter(Boolean);
  // Al abrir la campanita los libros nuevos cuentan como vistos (siguen en la lista hasta cambiar de página)
  const seeNotices = (e) => {
    if (e.newState === 'open' && newBooks.length) api('/account/new-books/seen', { method: 'POST' }).catch(() => {});
  };
  const links = user ? [LINKS[0], { to: '/me', label: 'Mi colección', short: 'Colección', icon: 'book' }, ...LINKS.slice(1)] : LINKS;
  const badge = 'pointer-events-none absolute -top-0.5 -right-0.5 min-w-5 rounded-full bg-rose px-1 text-center text-xs leading-5 font-bold text-night';
  const navIcon = 'size-10 border-transparent text-mist hover:text-aurora';
  const closeMenu = (e) => e.target.closest('a') && e.currentTarget.hidePopover();
  const tab = 'flex flex-1 flex-col items-center gap-0.5 py-2 text-[0.7rem] font-semibold transition';
  const tabColor = ({ isActive }) => `${tab} ${isActive ? 'text-moon' : 'text-mist hover:text-aurora'}`;
  const navLinks = links.map((link) => (
    <NavLink
      key={link.to}
      to={link.to}
      end={link.to === '/' || link.to === '/me'}
      className={({ isActive }) =>
        `shrink-0 rounded-full px-4 text-sm font-semibold tracking-wide transition py-1.5 ${
          isActive ? 'bg-nebula/25 text-moon ring-1 ring-nebula/60' : 'text-mist hover:text-aurora'
        }`}
    >
      {link.label}
    </NavLink>
  ));

  return (
    <>
    <header className={`sticky top-0 z-20 border-b border-line/60 backdrop-blur-lg ${inAdmin ? 'border-t-[3px] border-t-rose bg-rose/[0.06]' : 'bg-night/85'}`}>
      <div className="mx-auto flex max-w-7xl items-center gap-x-6 px-4 py-2 md:px-8 md:py-3">
        <NavLink to="/" className="group flex items-center gap-3" aria-label="Bookfly, inicio">
          {/* Luna con la fase de hoy: un círculo dorado y otro del color del cielo que se desplaza encima */}
          <span title={MOON.name} className="relative size-9 overflow-hidden rounded-full bg-moon shadow-[0_0_24px_rgb(255_215_122/0.6)] transition group-hover:shadow-[0_0_36px_rgb(255_215_122/0.9)]">
            <span aria-hidden="true" className="absolute inset-0 rounded-full bg-night" style={{ translate: `${MOON.shift}px -3px` }} />
          </span>
          <span className="font-display text-2xl tracking-[0.25em] text-starlight max-sm:sr-only lg:max-xl:sr-only">BOOKFLY</span>
        </NavLink>

        {inAdmin ? (
          <p className="text-xs font-semibold tracking-[0.2em] text-rose uppercase max-sm:sr-only">Modo administración</p>
        ) : (
          <nav aria-label="Principal" className="-mx-2 flex gap-1 max-lg:hidden">{navLinks}</nav>
        )}

        <div className="ml-auto flex items-center gap-4 max-sm:gap-2">
          {!inAdmin && <div className="max-lg:hidden"><NavSearch /></div>}
          {!inAdmin && (
            <div className="lg:hidden">
              <IconButton icon="search" popoverTarget="search-menu" label="Buscar" className={navIcon} />
              <div id="search-menu" popover="auto" onClick={closeMenu} className="glass fixed inset-auto top-16 right-3 w-[calc(100vw-1.5rem)] max-w-md rounded-2xl p-3 shadow-2xl shadow-night"><NavSearch /></div>
            </div>
          )}
          {inAdmin && <NavLink to="/me" className="text-sm whitespace-nowrap text-mist transition hover:text-aurora">Salir del panel</NavLink>}
          {active && (
            <div className="flex items-center gap-1">
              <span className="relative">
                <IconButton as={Link} to="/me/messages" icon="mail" label={`Mensajes${unread ? `, ${unread} sin leer` : ''}`} className={navIcon} />
                {unread > 0 && <span aria-hidden="true" className={badge}>{unread}</span>}
              </span>
              {/* popover nativo: se cierra solo con Esc o al pulsar fuera */}
              <span className="relative">
                <IconButton icon="bell" popoverTarget="notices" label={`Avisos${notices.length ? `, ${notices.length} pendientes` : ''}`} className={navIcon} />
                {notices.length > 0 && <span aria-hidden="true" className={badge}>{notices.length}</span>}
              </span>
              <div id="notices" popover="auto" onToggle={seeNotices} className="glass fixed inset-auto top-16 right-4 max-h-[70vh] w-72 overflow-y-auto rounded-2xl p-2 text-starlight shadow-2xl shadow-night">
                <p className="px-3 pt-1 pb-2 text-[0.65rem] tracking-[0.18em] text-mist uppercase">Avisos</p>
                {notices.length ? notices.map(([to, text]) => (
                  <Link key={to} to={to} onClick={(e) => e.currentTarget.closest('[popover]').hidePopover()}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-nebula/20 hover:text-moon">{text}</Link>
                )) : <p className="px-3 pb-2 text-sm text-mist">No tienes avisos nuevos.</p>}
              </div>
            </div>
          )}
          {user ? <UserMenu user={user} adminCount={adminCount} /> : (
            <>
              <Link to="/login" className="text-sm font-semibold text-mist transition hover:text-aurora">Entrar</Link>
              <Link to="/signup" className="btn-primary px-4 py-1.5 text-sm">Crear cuenta</Link>
            </>
          )}
        </div>
      </div>
    </header>

      {/* Móvil y tablet: barra inferior tipo app con lo más usado; lo demás en «Más» (popover nativo, como los avisos).
          Va fuera de la cabecera: su backdrop-blur haría que «fixed» se pegara a ella y no a la pantalla. */}
      {!inAdmin && (
        <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line/60 bg-night/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden">
          {links.filter((l) => l.icon).map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/' || link.to === '/me'} className={tabColor}>
              <Icon icon={link.icon} />{link.short ?? link.label}
            </NavLink>
          ))}
          <button type="button" popoverTarget="more-menu" className={tabColor({ isActive: links.some((l) => !l.icon && pathname.startsWith(l.to)) })}>
            <Icon icon="more" />Más
          </button>
          <div id="more-menu" popover="auto" onClick={closeMenu} className="glass fixed inset-auto right-3 bottom-20 w-48 rounded-2xl p-2 text-starlight shadow-2xl shadow-night">
            {links.filter((l) => !l.icon).map((link) => (
              <NavLink key={link.to} to={link.to} className={({ isActive }) => `block rounded-lg px-3 py-2.5 text-sm font-semibold ${isActive ? 'text-moon' : 'hover:bg-nebula/20 hover:text-moon'}`}>{link.label}</NavLink>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
