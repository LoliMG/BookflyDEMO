import { useParams } from 'react-router';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { NotFound } from '../NotFound/NotFound';
import { INFO_PAGES } from '../../data/infoPages';

/** Normas, preguntas frecuentes y textos legales (del pie de página) */
export function InfoPage() {
  const page = INFO_PAGES[useParams().slug];
  if (!page) return <NotFound />;
  return (
    <>
      <PageHeader title={page.title} />
      <div className="card max-w-3xl space-y-4 p-6 leading-relaxed text-starlight/90 md:p-8">
        {page.body.map((p) => <p key={p}>{p}</p>)}
      </div>
    </>
  );
}
