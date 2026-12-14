/** Foto redonda con aro dorado; sin foto, la inicial sobre el violeta del tema */
export function Avatar({ user, className = 'size-9 text-base' }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-nebula font-semibold text-night ring-2 ring-moon ring-offset-2 ring-offset-night ${className}`}>
      {user.avatar ? <img src={user.avatar} alt="" className="size-full object-cover" /> : user.display_name[0].toUpperCase()}
    </span>
  );
}
