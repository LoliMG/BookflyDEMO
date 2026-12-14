/** Interruptor: una casilla nativa invisible (teclado y lector de pantalla) que pinta el carril y la bolita de al lado */
export function Switch({ checked, onChange, children }) {
  return (
    <label className="group flex cursor-pointer items-center gap-2.5 text-sm text-mist transition has-checked:text-moon">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative h-[22px] w-10 shrink-0 rounded-full border border-line bg-night transition peer-checked:border-nebula peer-checked:bg-nebula peer-focus-visible:ring-2 peer-focus-visible:ring-aurora group-hover:border-aurora/60 peer-checked:[&>span]:translate-x-[18px] peer-checked:[&>span]:bg-moon">
        <span className="absolute top-[2px] left-[2px] size-4 rounded-full bg-mist transition duration-300" />
      </span>
      {children}
    </label>
  );
}
