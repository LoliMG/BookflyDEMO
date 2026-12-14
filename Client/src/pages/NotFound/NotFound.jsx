import { Link } from 'react-router';
import { PageTitle } from '../../components/PageHeader/PageHeader';

export function NotFound({ message = 'Esta página no existe.' }) {
  return (
    <div className="py-24 text-center">
      <PageTitle>Página perdida</PageTitle>
      <h1 className="mb-3 text-5xl">Página perdida</h1>
      <p className="mb-6 text-mist">{message}</p>
      <Link to="/" className="btn-primary">Volver al inicio</Link>
    </div>
  );
}
