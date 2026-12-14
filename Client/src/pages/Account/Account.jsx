import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Avatar } from '../../components/Avatar/Avatar';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Modal } from '../../components/UI/Modal/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../helpers/api';
import { useSubmit } from '../../hooks/useSubmit';
import { useApi } from '../../hooks/useApi';

const SECTIONS = [['perfil', 'Perfil'], ['privacidad', 'Privacidad'], ['generos', 'Géneros'], ['acceso', 'Acceso'], ['sesiones', 'Sesiones'], ['borrar', 'Borrar cuenta']];

function Card({ id, title, danger, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`card scroll-mt-28 p-6 md:p-8 ${danger ? 'border-rose/50' : ''}`}>
      <h2 id={`${id}-title`} className={`mb-5 text-lg tracking-[0.12em] uppercase ${danger ? 'text-rose' : ''}`}>{title}</h2>
      {children}
    </section>
  );
}

function Feedback({ error, done }) {
  if (error) return <p role="alert" className="text-sm text-rose">{error}</p>;
  if (typeof done === 'string') return <p role="status" className="text-sm text-aurora">{done}</p>;
  return null;
}

/** Perfil + privacidad: un solo formulario, porque el servidor los guarda juntos */
function ProfileForms() {
  const { user, setUser } = useAuth();
  const save = useSubmit();
  const submit = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    save.run(async () => {
      setUser(await api('/account/profile', {
        method: 'PUT',
        body: {
          display_name: form.get('display_name'),
          username: form.get('username'),
          bio: form.get('bio'),
          is_public: form.has('is_public'),
          messages_from: form.get('messages_from'),
        },
      }));
      return 'Guardado.';
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card id="perfil" title="Perfil">
        <div className="mb-6 flex items-center gap-4">
          <Avatar user={user} className="size-16 text-2xl" />
          {/* shortcut: aún no se pueden subir fotos de perfil; sale la inicial. Añadir subida y recorte (multer + sharp) */}
          <p className="text-sm text-mist">Tu foto de perfil es tu inicial. Pronto podrás subir una imagen.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label><span className="label">Nombre visible</span><input name="display_name" required maxLength={60} defaultValue={user.display_name} className="field" /></label>
          <label><span className="label">Usuario</span><input name="username" required minLength={3} maxLength={30} pattern="(?!\.+$)[^\s\/?#%\\]+" defaultValue={user.username} className="field" /></label>
          <label className="sm:col-span-2"><span className="label">Biografía</span><textarea name="bio" rows={2} maxLength={300} defaultValue={user.bio ?? ''} className="field" /></label>
        </div>
      </Card>
      <Card id="privacidad" title="Privacidad">
        <label className="flex items-center justify-between gap-4">
          <span>
            Perfil público
            <span className="block text-sm text-mist">Cualquiera puede ver tu biblioteca y tus citas públicas. Si no, solo tus amigos.</span>
          </span>
          <input type="checkbox" name="is_public" defaultChecked={user.is_public} className="size-5 accent-moon" />
        </label>
        <label className="mt-5 block">
          <span className="label">Quién puede escribirte</span>
          <select name="messages_from" defaultValue={user.messages_from} className="field">
            <option value="todos">Todo el mundo</option>
            <option value="amigos">Solo mis amigos</option>
            <option value="nadie">Nadie</option>
          </select>
        </label>
      </Card>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={save.busy} className="btn-primary">Guardar perfil y privacidad</button>
        <Feedback {...save} />
      </div>
    </form>
  );
}

/** Géneros favoritos: la campanita avisa cuando entra al catálogo un libro de alguno */
function GenresForm() {
  const genres = useApi('/account/genres');
  const save = useSubmit();
  const submit = (e) => {
    e.preventDefault();
    const list = new FormData(e.currentTarget).getAll('genres');
    save.run(async () => {
      genres.setData(await api('/account/genres', { method: 'PUT', body: { genres: list } }));
      return 'Guardado.';
    });
  };

  return (
    <form onSubmit={submit}>
      <Card id="generos" title="Géneros favoritos">
        <p className="mb-4 text-sm text-mist">Te avisamos en la campanita 🔔 cuando entre al catálogo un libro nuevo de estos géneros.</p>
        {genres.loading ? <p className="text-sm text-mist">Cargando…</p> : genres.error ? <p role="alert" className="text-sm text-rose">{genres.error}</p> : (
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">Géneros</legend>
            {genres.data.all.map((g) => (
              <label key={g} className="cursor-pointer rounded-full bg-dusk-2 px-3 py-1 text-sm text-mist ring-1 ring-line/60 transition hover:text-aurora has-checked:bg-moon has-checked:font-semibold has-checked:text-night has-checked:ring-moon has-focus-visible:ring-2 has-focus-visible:ring-aurora">
                <input type="checkbox" name="genres" value={g} defaultChecked={genres.data.mine.includes(g)} className="sr-only" />
                {g}
              </label>
            ))}
          </fieldset>
        )}
        <div className="mt-5 flex items-center gap-4">
          <button type="submit" disabled={save.busy || genres.loading} className="btn-primary">Guardar géneros</button>
          <Feedback {...save} />
        </div>
      </Card>
    </form>
  );
}

function AccessForm() {
  const { user, setUser } = useAuth();
  const change = useSubmit();
  const resend = useSubmit();
  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('password') !== data.get('repeat')) return change.run(() => { throw new Error('Las contraseñas nuevas no coinciden.'); });
    change.run(async () => {
      const { message } = await api('/account/password', { method: 'PUT', body: { current: data.get('current') ?? '', password: data.get('password') } });
      form.reset();
      if (!user.has_password) setUser({ ...user, has_password: true });
      return message;
    });
  };

  return (
    <Card id="acceso" title="Acceso">
      <p className="mb-1 text-sm text-mist">Email</p>
      <p className="mb-6">
        {user.email}{' '}
        {user.email_verified
          ? <span className="text-sm text-aurora">· confirmado</span>
          : (
            <>
              <span className="text-sm text-rose">· sin confirmar</span>{' '}
              <button type="button" className="text-sm text-aurora underline" disabled={resend.busy}
                onClick={() => resend.run(async () => (await api('/auth/resend-verify', { method: 'POST' })).message)}>
                Reenviar enlace
              </button>
            </>
          )}
      </p>
      <Feedback {...resend} />
      {!user.has_password && (
        <p className="mb-4 text-sm text-mist">Entras con Google. Si quieres entrar también con tu email, crea una contraseña (hace falta haber entrado hace menos de 10 minutos).</p>
      )}
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-3">
        {user.has_password && <label><span className="label">Contraseña actual</span><input name="current" type="password" autoComplete="current-password" required className="field" /></label>}
        <label><span className="label">Nueva</span><input name="password" type="password" autoComplete="new-password" required minLength={8} className="field" /></label>
        <label><span className="label">Repite la nueva</span><input name="repeat" type="password" autoComplete="new-password" required minLength={8} className="field" /></label>
        <div className="flex items-center gap-4 sm:col-span-3">
          <button type="submit" disabled={change.busy} className="btn-ghost">{user.has_password ? 'Cambiar contraseña' : 'Crear contraseña'}</button>
          <Feedback {...change} />
        </div>
      </form>
    </Card>
  );
}

export function Account() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const out = useSubmit();
  const del = useSubmit();

  const logoutAll = () => out.run(async () => {
    await api('/account/logout-all', { method: 'POST' });
    navigate('/');
    setUser(null);
  });

  const deleteAccount = (e) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    del.run(async () => {
      if (!user.has_password && password.trim().toLowerCase() !== user.username) throw new Error(`Escribe ${user.username} para confirmar.`);
      await api('/account/delete', { method: 'POST', body: { password } });
      navigate('/');
      setUser(null);
    });
  };

  return (
    <>
      <PageHeader title="Cuenta" />
      <div className="grid gap-8 md:grid-cols-[11rem_1fr]">
        <nav aria-label="Secciones de la cuenta" className="flex gap-1 overflow-x-auto md:sticky md:top-28 md:flex-col md:self-start">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-nebula/20 ${id === 'borrar' ? 'text-rose' : 'text-mist hover:text-moon'}`}>{label}</a>
          ))}
        </nav>
        <div className="min-w-0 space-y-6">
          <ProfileForms />
          <GenresForm />
          <AccessForm />
          <Card id="sesiones" title="Sesiones">
            <p className="mb-4 text-sm text-mist">Cierra la sesión en todos los dispositivos donde hayas entrado, también en este.</p>
            <button type="button" onClick={logoutAll} disabled={out.busy} className="btn-ghost">Cerrar sesión en todas partes</button>
            <Feedback {...out} />
          </Card>
          <Card id="borrar" title="Borrar cuenta" danger>
            <p className="mb-4 text-sm leading-relaxed text-mist">
              Tu cuenta se desactivará y tendrás <strong className="text-starlight">3 días</strong> para reactivarla entrando de nuevo.
              Después se borrarán para siempre tu biblioteca, estanterías, citas, opiniones, amigos, mensajes y lo que hayas escrito en el foro.
            </p>
            <button type="button" onClick={() => setConfirmDelete(true)} className="btn border border-rose text-rose hover:bg-rose/15">Borrar mi cuenta…</button>
          </Card>
        </div>
      </div>

      {confirmDelete && (
        <Modal title="¿Borrar tu cuenta?" onClose={() => setConfirmDelete(false)} size="max-w-md">
          <form onSubmit={deleteAccount} className="space-y-4">
            {user.has_password ? (
              <>
                <p className="text-sm text-mist">Escribe tu contraseña para confirmar. Tendrás 3 días para arrepentirte.</p>
                <label className="block"><span className="label">Contraseña</span><input name="password" type="password" autoComplete="current-password" required className="field" autoFocus /></label>
              </>
            ) : (
              <>
                {/* Sin contraseña (Google): escribir el usuario evita borrarla sin querer; el servidor exige haber entrado hace poco */}
                <p className="text-sm text-mist">Escribe tu usuario, <strong className="text-starlight">{user.username}</strong>, para confirmar. Tendrás 3 días para arrepentirte.</p>
                <label className="block"><span className="label">Usuario</span><input name="password" required autoComplete="off" className="field" autoFocus /></label>
              </>
            )}
            <Feedback {...del} />
            <div className="flex justify-end gap-3">
              <button type="button" className="btn-ghost" onClick={() => setConfirmDelete(false)}>Cancelar</button>
              <button type="submit" className="btn-danger" disabled={del.busy}>Borrar mi cuenta</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
