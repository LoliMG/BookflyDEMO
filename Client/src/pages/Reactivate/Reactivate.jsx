import { useEffect, useState } from 'react';
import { Avatar } from '../../components/Avatar/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../helpers/api';
import { PageTitle } from '../../components/PageHeader/PageHeader';

const parts = (ms) => {
  const m = Math.max(0, Math.floor(ms / 60000));
  return [[Math.floor(m / 1440), 'días'], [Math.floor(m / 60) % 24, 'horas'], [m % 60, 'min']];
};

/** Lo único que ve una cuenta en sus 3 días de borrado: la cuenta atrás y el botón para reactivarla */
export function Reactivate() {
  const { user, setUser, logout } = useAuth();
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const reactivate = async () => {
    try {
      setUser(await api('/auth/reactivate', { method: 'POST' }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="mx-auto max-w-lg py-12 text-center">
      <p aria-hidden="true" className="text-sm tracking-[0.6em] pl-[0.6em] text-moon/80">✦ · ✦</p>
      <Avatar user={user} className="mx-auto mt-6 size-20 text-3xl opacity-70 grayscale-[60%]" />
      <PageTitle>Reactivar cuenta</PageTitle>
      <h1 className="mt-6 font-serif text-3xl tracking-normal normal-case">Nos alegramos de tenerte de vuelta</h1>
      <p className="mt-2 text-mist">¿Quieres reactivar tu cuenta?</p>
      <div className="mt-8 flex justify-center gap-6" role="timer" aria-label="Tiempo hasta el borrado definitivo">
        {parts(new Date(user.deletes_at) - now).map(([n, label]) => (
          <div key={label}>
            <p className="font-display text-4xl text-moon">{n}</p>
            <p className="text-xs tracking-[0.15em] text-mist uppercase">{label}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-mist">Después, tu cuenta se borrará para siempre.</p>
      {error && <p role="alert" className="mt-4 text-rose">{error}</p>}
      <button type="button" onClick={reactivate} className="btn-primary mt-8">Reactivar cuenta</button>
      <button type="button" onClick={logout} className="mt-4 block w-full text-sm text-mist hover:text-aurora">Cerrar sesión</button>
    </section>
  );
}
