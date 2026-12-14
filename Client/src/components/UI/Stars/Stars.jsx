/** Valoración de 1 a 5 como estrellas; nada si no hay valoración */
export function Stars({ rating, className = '' }) {
  if (!rating) return null;
  return (
    <span role="img" className={`text-moon ${className}`} aria-label={`${rating} de 5 estrellas`} title={`${rating} / 5`}>
      {'★'.repeat(rating)}
      <span className="text-starlight/40">{'★'.repeat(5 - rating)}</span>
    </span>
  );
}
