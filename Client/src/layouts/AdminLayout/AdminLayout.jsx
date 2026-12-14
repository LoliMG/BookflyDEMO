import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { NotFound } from '../../pages/NotFound/NotFound';

const SECTIONS = [
  { to: '/admin', label: 'Resumen' },
  { to: '/admin/requests', label: 'Solicitudes' },
  { to: '/admin/catalog', label: 'Catálogo' },
  { to: '/admin/users', label: 'Usuarios' },
  { to: '/admin/forum', label: 'Foro' },
  { to: '/admin/reports', label: 'Denuncias' },
  { to: '/admin/moderation', label: 'Moderación' },
];

/** Menú lateral rosa del panel de administración (la franja está en la barra) */
export function AdminLayout() {
  const { user } = useAuth();
  // Esconder la página no protege nada: el servidor comprueba el rol en cada petición de /api/admin
  if (user.role !== 'admin') return <NotFound />;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[12rem_minmax(0,1fr)]">
      <nav aria-label="Administración" className="flex gap-1 overflow-x-auto max-md:scroll-fade md:sticky md:top-28 md:flex-col md:self-start">
        {SECTIONS.map((s) => (
          <NavLink
            key={s.to}
            to={s.to}
            end={s.to === '/admin'}
            className={({ isActive }) =>
              `shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-rose/15 text-rose' : 'text-mist hover:text-rose'}`}
          >
            {s.label}
          </NavLink>
        ))}
      </nav>
      <div className="min-w-0"><Outlet /></div>
    </div>
  );
}
