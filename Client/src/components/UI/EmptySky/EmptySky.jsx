/** Lista vacía con un pequeño cielo: una luna y estrellas que titilan, y el texto debajo */
export function EmptySky({ children, className = '' }) {
  return (
    <div className={`card flex flex-col items-center gap-3 px-6 py-10 text-center text-mist ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 120 60" className="w-32">
        <circle cx="60" cy="30" r="14" className="fill-moon" />
        <circle cx="66" cy="25" r="13" className="fill-dusk" />
        {[[18, 14, 1.6], [34, 44, 1.2], [92, 12, 1.4], [104, 40, 1.8], [80, 50, 1], [12, 38, 1]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} className="animate-twinkle fill-starlight" style={{ animationDelay: `${-i * 1.1}s` }} />
        ))}
      </svg>
      <div>{children}</div>
    </div>
  );
}
