import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar } from '../Avatar/Avatar';

// Mi colección y Mensajes están en la barra; aquí lo de menos uso
const GROUPS = [
  { title: 'Comunidad', links: [['/me/threads', 'Mis hilos del foro'], ['/me/friends', 'Amigos']] },
  { links: [['/account', 'Cuenta']] },
];
const ADMIN = { title: 'Administración', links: [['/admin', 'Panel de moderación']] };

/** Avatar que abre un menú: Esc, clic fuera o elegir una opción lo cierran; las flechas recorren las opciones */
export function UserMenu({ user, adminCount = 0 }) {
  const [open, setOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const root = useRef(null);
  const button = useRef(null);

  const items = () => [...root.current.querySelectorAll('[role="menuitem"]')];
  const close = (focusButton = true) => {
    setOpen(false);
    if (focusButton) button.current.focus();
  };

  useEffect(() => {
    if (!open) return;
    items()[0].focus();
    const onClick = (e) => !root.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', onClick);
    return () => document.removeEventListener('pointerdown', onClick);
  }, [open]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') return close();
    if (e.key === 'Tab') return setOpen(false); // el foco sigue su camino y el menú no se queda abierto detrás
    const list = items();
    const i = list.indexOf(document.activeElement);
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    list[(next + list.length) % list.length].focus();
  };

  const item = 'block rounded-lg px-3 py-2 text-sm outline-none hover:bg-nebula/20 hover:text-moon focus-visible:bg-nebula/20 focus-visible:text-moon';

  return (
    <div ref={root} className="relative" onKeyDown={open ? onKeyDown : undefined}>
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menú de ${user.display_name}`}
        onClick={() => setOpen((o) => !o)}
        className="flex cursor-pointer items-center gap-1.5 rounded-full text-mist transition hover:text-moon"
      >
        <Avatar user={user} />
        <span aria-hidden="true" className="text-xs">▾</span>
      </button>

      {open && (
        <div role="menu" aria-label="Tu cuenta" className="glass absolute right-0 z-30 mt-3 w-60 rounded-2xl p-1.5 shadow-2xl shadow-night max-sm:fixed max-sm:inset-x-3 max-sm:w-auto">
          <div className="flex items-center gap-3 px-3 pt-2 pb-3">
            <Avatar user={user} className="size-10 text-lg" />
            <div>
              <p className="font-semibold">{user.display_name}</p>
              <p className="text-xs text-mist">@{user.username}</p>
            </div>
          </div>
          {(user.role === 'admin' ? [ADMIN, ...GROUPS] : GROUPS).map((group, g) => (
            <div key={g} role="group" aria-label={group.title} className="border-t border-line/70 py-1.5">
              {group.title && <p aria-hidden="true" className="px-3 pt-1 pb-0.5 text-[0.65rem] tracking-[0.18em] text-mist uppercase">{group.title}</p>}
              {group.links.map(([to, label]) => (
                <Link key={label} to={to} role="menuitem" tabIndex={-1} onClick={() => close(false)} className={`${item} flex justify-between text-starlight`}>
                  {label}
                  {to === '/admin' && adminCount > 0 && <span className="rounded-full bg-rose px-2 text-xs font-bold text-night" aria-label={`${adminCount} pendientes`}>{adminCount}</span>}
                </Link>
              ))}
            </div>
          ))}
          <div className="border-t border-line/70 pt-1.5">
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={async () => {
                close(false);
                navigate('/'); // antes de cerrar: si no, la página con sesión mandaría a Entrar
                await logout();
              }}
              className={`${item} w-full cursor-pointer text-left text-mist`}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
