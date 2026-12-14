export function Loader({ text = 'Cargando…' }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-24 text-mist">
      <span className="size-8 animate-spin rounded-full border-4 border-line border-t-moon" aria-hidden="true" />
      {text}
    </div>
  );
}

/** Para un resultado de useApi: el Loader, el error o children(data) */
export function Loaded({ result, children }) {
  if (result.loading) return <Loader />;
  if (result.error) return <p role="alert" className="text-rose">{result.error}</p>;
  return children(result.data);
}
