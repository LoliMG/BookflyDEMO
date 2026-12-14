import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../helpers/api';
import { useSubmit } from '../../hooks/useSubmit';
import { AuthCard } from '../Login/Login';
import { PageTitle } from '../../components/PageHeader/PageHeader';

/** /forgot-password: pide el enlace por correo */
export function ForgotPassword() {
  const send = useSubmit();
  const submit = (e) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email');
    send.run(async () => (await api('/auth/forgot-password', { method: 'POST', body: { email } })).message);
  };
  return (
    <AuthCard title="Recuperar contraseña" error={send.error} busy={send.busy} submitText="Enviarme un enlace" onSubmit={submit}
      footer={<Link to="/login" className="text-aurora hover:text-moon">Volver a Entrar</Link>}>
      <p className="text-sm text-mist">Te mandaremos un enlace para elegir una contraseña nueva. Caduca en 1 hora.</p>
      <label className="block"><span className="label">Email</span><input name="email" type="email" autoComplete="email" required className="field" /></label>
      {typeof send.done === 'string' && <p role="status" className="text-sm text-aurora">{send.done}</p>}
    </AuthCard>
  );
}

/** /reset-password?token=…: elige la nueva y entra */
export function ResetPassword() {
  const [params] = useSearchParams();
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const save = useSubmit();
  const submit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (data.get('password') !== data.get('repeat')) return save.run(() => { throw new Error('Las contraseñas no coinciden.'); });
    save.run(async () => {
      setUser(await api('/auth/reset-password', { method: 'POST', body: { token: params.get('token') ?? '', password: data.get('password') } }));
      navigate('/me', { replace: true });
    });
  };
  return (
    <AuthCard title="Nueva contraseña" error={save.error} busy={save.busy} submitText="Guardar y entrar" onSubmit={submit}
      footer={<Link to="/forgot-password" className="text-aurora hover:text-moon">Pedir otro enlace</Link>}>
      <label className="block"><span className="label">Contraseña nueva</span><input name="password" type="password" autoComplete="new-password" required minLength={8} className="field" /></label>
      <label className="block"><span className="label">Repítela</span><input name="repeat" type="password" autoComplete="new-password" required minLength={8} className="field" /></label>
    </AuthCard>
  );
}

/** /verify-email?token=…: confirma el email al abrir el enlace */
export function VerifyEmail() {
  const [params] = useSearchParams();
  const [result, setResult] = useState({ status: 'loading' });
  const sent = useRef(false); // StrictMode monta dos veces en desarrollo: el token solo se puede gastar una

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    api('/auth/verify-email', { method: 'POST', body: { token: params.get('token') ?? '' } })
      .then(({ message }) => setResult({ status: 'ok', message }))
      .catch((err) => setResult({ status: 'error', message: err.message }));
  }, [params]);

  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <PageTitle>Confirmar email</PageTitle>
      <h1 className="text-4xl">Confirmar email</h1>
      <p role="status" className={`mt-6 ${result.status === 'error' ? 'text-rose' : 'text-mist'}`}>
        {result.status === 'loading' ? 'Comprobando el enlace…' : result.message}
      </p>
      <Link to="/me" className="btn-primary mt-8">Ir a mi biblioteca</Link>
    </div>
  );
}
