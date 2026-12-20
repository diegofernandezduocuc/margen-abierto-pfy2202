import { Link, useLocation, useParams } from 'react-router';
import { useFichaQuery } from './biblioteca/estado';
import { mostrarFecha } from './biblioteca/catalogo';
import Estado from './Estado';

function Portada({ libro }) {
  return <span className="portada" aria-hidden="true">
    <span>{libro.titulo}</span>
    <img src={`./portadas/${libro.id}.webp`} alt="" onError={e => { e.currentTarget.hidden = true; }} />
  </span>;
}

function Disponibilidad({ libro }) {
  return <p className={libro.disponibles ? 'sello' : 'sello agotado'}>
    {libro.disponibles} {libro.disponibles === 1 ? 'disponible' : 'disponibles'} · {libro.prestadas} en préstamo
  </p>;
}

function Activos({ libro, fechas = false }) {
  const { pathname, search, state } = useLocation();
  const origen = pathname === '/catalogo' ? { search } : state;
  if (!libro.prestadas) return <p>No hay ejemplares en préstamo.</p>;
  return <ul className="grid gap-2">
    {libro.prestamosActivos.map(p => <li key={p.id}>
      <Link className="enlace" state={origen} to={`/usuarios?persona=${p.usuario.id}`}>{p.usuario.nombre}</Link>
      {fechas && <p>Préstamo: {mostrarFecha(p.fechaPrestamo)} · Devolución prevista: {mostrarFecha(p.fechaPrevista)}</p>}
    </li>)}
  </ul>;
}

export function Tarjeta({ libro }) {
  const { search } = useLocation();
  const destino = `/libros/${libro.id}`;
  return <article className="panel tarjeta">
    <Link className="vitrina" to={destino} state={{ search }} aria-label={`Ver ficha de ${libro.titulo}`}>
      <Portada libro={libro} />
      <span className="genero">{libro.genero}</span>
    </Link>
    <div className="p-5">
      <h2><Link to={destino} state={{ search }}>{libro.titulo}</Link></h2>
      <p>{libro.autor}</p>
      <p className="isbn">ISBN {libro.isbn}</p>
      <Disponibilidad libro={libro} />
      <details><summary>Ver préstamos activos</summary><Activos libro={libro} /></details>
    </div>
  </article>;
}

export function Ficha() {
  const { id } = useParams();
  const { state } = useLocation();
  const consulta = useFichaQuery(id);
  const libro = consulta.currentData;
  return <>
    <Link className="enlace regreso" to={`/catalogo${state?.search ?? ''}`}>Volver al catálogo</Link>
    {consulta.isError || libro === undefined ? <Estado consulta={consulta} />
      : !libro ? <h1 className="panel">Libro no encontrado</h1>
      : <article className="panel grid gap-7 md:grid-cols-[30%_1fr]">
        <figure className="text-center">
          <Portada libro={libro} />
          <figcaption className="mt-3">Portada de referencia</figcaption>
        </figure>
        <div>
          <p className="etiqueta">{libro.genero}</p>
          <h1>{libro.titulo}</h1>
          <p className="text-xl">{libro.autor}</p>
          <p className="isbn">ISBN {libro.isbn}</p>
          <h2 className="mt-5">Disponibilidad actual</h2>
          <Disponibilidad libro={libro} />
          <h2 className="mb-2">Préstamos activos</h2>
          <Activos libro={libro} fechas />
          <h2 className="mt-5">Sobre el libro</h2>
          <p>{libro.sinopsis}</p>
        </div>
      </article>}
  </>;
}
