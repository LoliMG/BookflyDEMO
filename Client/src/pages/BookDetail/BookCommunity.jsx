import { Link } from 'react-router';
import { Avatar } from '../../components/Avatar/Avatar';
import { ReportButton } from '../../components/ReportButton/ReportButton';
import { Stars } from '../../components/UI/Stars/Stars';
import { QuoteCard } from '../../components/QuoteCard/QuoteCard';

/** Opiniones de otros lectores (las tuyas salen en la pestaña Sinopsis) */
export function Reviews({ book, reviews }) {
  if (!reviews.length) return <p className="text-mist">Aún nadie más ha compartido su opinión de este libro.</p>;
  return (
    <ul className="space-y-4">
      {reviews.map((r) => (
        <li key={r.user_id} className="rounded-xl border border-line/60 p-5">
          <div className="mb-2 flex items-center gap-3">
            <Avatar user={r} className="size-8 text-sm" />
            <Link to={`/u/${r.username}`} className="font-semibold hover:text-aurora">{r.display_name}</Link>
            <Stars rating={r.rating} className="text-sm" />
            <ReportButton kind="review" targetId={r.user_id} bookId={book.id} icon className="ml-auto rounded-full px-1.5 py-0.5 text-base leading-none transition hover:bg-rose/15" />
          </div>
          <p className="font-serif text-lg whitespace-pre-line text-starlight/90">{r.review}</p>
        </li>
      ))}
    </ul>
  );
}

/** Citas de un libro: las públicas de otros lectores o, con own, las tuyas */
export function Quotes({ quotes, cover, own = false }) {
  if (!quotes.length) return <p className="text-mist">Aún nadie más ha compartido citas de este libro.</p>;
  return (
    <ul className="space-y-4">
      {quotes.map((q) => (
        <QuoteCard key={q.id} quote={q} cover={cover} showBook={false}
          meta={!own && <Link to={`/u/${q.username}`} title={`Guardada por ${q.display_name}`} className="hover:text-aurora">@{q.username}</Link>}>
          {!own && <ReportButton kind="quote" targetId={q.id} icon className="rounded-full px-2.5 py-1.5 hover:bg-rose/15" />}
        </QuoteCard>
      ))}
    </ul>
  );
}
