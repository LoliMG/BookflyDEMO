import { Navigate, Outlet, useLocation } from 'react-router';
import { Loader } from '../components/UI/Loader/Loader';
import { useAuth } from '../contexts/AuthContext';
import { useLibrary } from '../contexts/LibraryContext';
import { Reactivate } from '../pages/Reactivate/Reactivate';

/** Páginas con sesión: sin ella manda a Entrar (y luego vuelve aquí); con ella espera a que llegue su biblioteca. Una cuenta desactivada solo ve Reactivar. */
export function RequireUser() {
  const { user } = useAuth();
  const { status, error, reload } = useLibrary();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.deletes_at) return <Reactivate />; // en sus 3 días de borrado solo puede reactivarla
  if (status === 'loading') return <Loader text="Contando estrellas…" />;
  if (status === 'error') {
    return (
      <div role="alert" className="glass mx-auto mt-16 max-w-md rounded-2xl p-6 text-center">
        <p className="mb-4 text-rose">{error}</p>
        <button type="button" className="btn-ghost" onClick={reload}>Reintentar</button>
      </div>
    );
  }
  return <Outlet />;
}
