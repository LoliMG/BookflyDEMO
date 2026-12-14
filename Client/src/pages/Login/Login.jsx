import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { GOOGLE_LOGIN_URL } from '../../helpers/api';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../contexts/AuthContext';
import { PageTitle } from '../../components/PageHeader/PageHeader';

/** Tarjeta centrada con el título y el formulario de Entrar o Crear cuenta */
const GOOGLE_ERRORS = {
  error: 'No se pudo entrar con Google. Vuelve a intentarlo.',
  suspendida: 'Tu cuenta está suspendida por incumplir las normas de la comunidad.',
};

export function AuthCard({ title, error, busy, submitText, onSubmit, children, footer }) {
  // El botón solo sale si el servidor tiene las credenciales de Google
  const google = useApi('/auth/providers').data?.google;
  const googleError = GOOGLE_ERRORS[useSearchParams()[0].get('google')];
  return (
    <div className="mx-auto max-w-md py-8">
      <p aria-hidden="true" className="text-center text-sm tracking-[0.6em] pl-[0.6em] text-moon/80">✦ · ✦</p>
      <PageTitle>{title}</PageTitle>
      <h1 className="mt-4 text-center text-4xl">{title}</h1>
      <form onSubmit={onSubmit} className="card mt-8 space-y-5 p-8">
        {children}
        {(error || googleError) && <p role="alert" className="text-sm text-rose">{error || googleError}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Un momento…' : submitText}</button>
        {google && (
          <>
            <p className="flex items-center gap-3 text-xs text-mist before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">o</p>
            <a href={GOOGLE_LOGIN_URL} className="btn-ghost flex w-full items-center justify-center gap-3">
              <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
                <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
              </svg>
              Continuar con Google
            </a>
          </>
        )}
      </form>
      <p className="mt-6 text-center text-sm text-mist">{footer}</p>
    </div>
  );
}

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/me';
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(Object.fromEntries(new FormData(e.currentTarget)));
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title="Entrar"
      error={error}
      busy={busy}
      submitText="Entrar"
      onSubmit={submit}
      footer={<>¿Aún no tienes cuenta? <Link to="/signup" className="text-aurora hover:text-moon">Crea tu biblioteca</Link></>}
    >
      <label className="block">
        <span className="label">Email</span>
        <input name="email" type="email" autoComplete="email" required className="field" />
      </label>
      <label className="block">
        <span className="label">Contraseña</span>
        <input name="password" type="password" autoComplete="current-password" required className="field" />
      </label>
      <Link to="/forgot-password" className="block text-right text-sm text-mist hover:text-aurora">¿Has olvidado tu contraseña?</Link>
    </AuthCard>
  );
}
