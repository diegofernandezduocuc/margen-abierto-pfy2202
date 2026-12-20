export default function Estado({ consulta }) {
  if (!consulta.isError) return <p className="panel" role="status">Cargando datos…</p>;
  return <div className="panel" role="alert">
    <h2>No se pudo completar la consulta</h2>
    <p>{consulta.error}</p>
    <button className="enlace" onClick={() => consulta.refetch()}>Volver a intentar</button>
  </div>;
}
