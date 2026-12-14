import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { AuthCard } from '../Login/Login';

export function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/me" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register(Object.fromEntries(new FormData(e.currentTarget)));
      navigate('/me', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title="Crear cuenta"
      error={error}
      busy={busy}
      submitText="Crear mi biblioteca"
      onSubmit={submit}
      footer={<>¿Ya tienes cuenta? <Link to="/login" className="text-aurora hover:text-moon">Entra</Link></>}
    >
      <label className="block">
        <span className="label">Tu nombre</span>
        <input name="display_name" autoComplete="name" required maxLength={60} className="field" />
      </label>
      <label className="block">
        <span className="label">Nombre de usuario</span>
        <input name="username" autoComplete="username" required minLength={3} maxLength={30} pattern="(?!\.+$)[^\s\/?#%\\]+" aria-describedby="username-hint" className="field" />
        <span id="username-hint" className="mt-1 block text-xs text-mist">Sin espacios ni / ? # % ni \. Será tu @.</span>
      </label>
      <label className="block">
        <span className="label">Email</span>
        <input name="email" type="email" autoComplete="email" required className="field" />
      </label>
      <label className="block">
        <span className="label">Contraseña</span>
        <input name="password" type="password" autoComplete="new-password" required minLength={8} aria-describedby="password-hint" className="field" />
        <span id="password-hint" className="mt-1 block text-xs text-mist">Mínimo 8 caracteres.</span>
      </label>
    </AuthCard>
  );
}
