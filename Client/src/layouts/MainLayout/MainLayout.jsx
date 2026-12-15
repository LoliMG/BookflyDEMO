import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate, useNavigationType } from 'react-router';
import { TopNav } from '../../components/TopNav/TopNav';
import { Footer } from '../../components/Footer/Footer';
import { Loader } from '../../components/UI/Loader/Loader';
import { useAuth } from '../../contexts/AuthContext';

/**
 * «← Volver» a la página de la que vienes (con su scroll y sus filtros), en todas menos Inicio.
 * No sale si entraste directamente a esta página (con un enlace o recargando): no hay a dónde volver dentro de Bookfly.
 */
function BackButton() {
  const { key, pathname } = useLocation();
  const navigate = useNavigate();
  if (pathname === '/' || key === 'default') return null;
  return (
    <button type="button" onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1.5 text-sm text-mist transition hover:text-aurora">
      <span aria-hidden="true">←</span> Volver
    </button>
  );
}

// Pestañas de una misma sección (perfil, admin): cambiar de pestaña no sube la página. Mensajes no es pestaña.
const section = (path) => path.match(/^\/(me|admin)(\/(?!messages)|$)/)?.[1];

/** Al abrir otra página (un enlace, no «atrás») empieza arriba, salvo si va a un #ancla o cambia de pestaña */
function useScrollToTop() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  const last = useRef(pathname);
  useEffect(() => {
    const from = last.current;
    last.current = pathname;
    if (type === 'POP' || hash || from === pathname) return;
    if (section(from) && section(from) === section(pathname)) return;
    window.scrollTo(0, 0);
  }, [pathname, hash, type]);
}

/** Barra superior + página + pie, para todas las rutas (perfil y admin añaden su parte dentro). */
export function MainLayout() {
  const { status } = useAuth();
  useScrollToTop();

  return (
    // min-h-dvh + flex-1 en main: en páginas cortas el pie queda abajo del todo
    // max-lg:pb-16: hueco para la barra inferior de móvil y tablet
    <div className="flex min-h-dvh flex-col max-lg:pb-16">
      {/* Estrella fugaz: cruza el cielo cada 14 s (con «reducir movimiento» no se anima y no se ve) */}
      <span aria-hidden="true" className="pointer-events-none fixed top-[12vh] right-[8vw] -z-10 h-px w-28 animate-[shooting-star_14s_ease-out_infinite] rounded-full bg-gradient-to-l from-transparent via-starlight/70 to-white opacity-0 [animation-delay:4s]" />
      <TopNav />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-8 md:py-12">
        {/* Hasta saber si hay sesión, para no enseñar "Entrar" a quien ya ha entrado */}
        {status === 'loading' ? <Loader text="Contando estrellas…" /> : <><BackButton /><Outlet /></>}
      </main>
      <Footer />
    </div>
  );
}
