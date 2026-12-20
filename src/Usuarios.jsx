import { Link, useLocation, useSearchParams } from 'react-router';
import { useUsuariosQuery } from './biblioteca/estado';
import { filtrarUsuarios, mostrarFecha } from './biblioteca/catalogo';
import Estado from './Estado';

function Historial({ usuario }) {
  const { state } = useLocation();
  return <article className="panel">
    <h2>{usuario.nombre}</h2>
    {!usuario.prestamos.length && <p>No tiene préstamos registrados.</p>}
    <ul>{usuario.prestamos.map(p => <li className="registro" key={p.id}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3><Link className="enlace" state={state} to={`/libros/${p.libro.id}`}>{p.libro.titulo}</Link></h3>
          <p>{p.libro.autor} · ISBN {p.libro.isbn}</p>
        </div>
        <strong>{p.fechaDevolucion ? 'Devuelto' : 'En préstamo'}</strong>
      </div>
      <dl className="fechas mt-3 grid gap-3 sm:grid-cols-3">
        <div><dt>Préstamo</dt><dd>{mostrarFecha(p.fechaPrestamo)}</dd></div>
        <div><dt>Devolución prevista</dt><dd>{mostrarFecha(p.fechaPrevista)}</dd></div>
        <div><dt>Devolución efectiva</dt><dd>{mostrarFecha(p.fechaDevolucion)}</dd></div>
      </dl>
    </li>)}</ul>
  </article>;
}

export default function Usuarios() {
  const { state } = useLocation();
  const [params, actualizar] = useSearchParams();
  const consulta = useUsuariosQuery();
  if (!consulta.isSuccess) return <Estado consulta={consulta} />;
  const usuarios = consulta.data;
  const texto = params.get('buscar') ?? '';
  const persona = params.get('persona');
  const resultados = filtrarUsuarios(usuarios, texto);
  const seleccion = resultados.find(u => u.id === persona);
  const inexistente = persona && !usuarios.some(u => u.id === persona);
  const visibles = inexistente ? [] : seleccion ? [seleccion] : resultados;

  function buscar(valor) {
    actualizar(valor ? { buscar: valor } : {}, { replace: true, state });
  }

  function elegir(id) {
    const filtros = new URLSearchParams(params);
    if (id) filtros.set('persona', id);
    else filtros.delete('persona');
    actualizar(filtros, { state });
  }

  return <>
    <h1>Usuarios y préstamos</h1>
    <p className="my-3">El historial incluye préstamos vigentes y devueltos. Los ejemplares devueltos ya no se cuentan como prestados en el catálogo.</p>
    <label className="panel block">Buscar por libro o usuario
      <input type="search" value={texto} placeholder="Ej.: Drácula o Inés" onChange={e => buscar(e.target.value)} />
    </label>
    <div className="flex flex-wrap justify-between gap-2 py-5">
      <p role="status">{visibles.length} {visibles.length === 1 ? 'usuario encontrado' : 'usuarios encontrados'}</p>
      {texto && <button className="enlace" onClick={() => buscar('')}>Limpiar búsqueda</button>}
    </div>
    {persona && !inexistente && !seleccion && resultados.length > 0 &&
      <p className="panel mb-4">La persona seleccionada no coincide con la búsqueda. Se muestran las demás coincidencias.</p>}
    {!usuarios.length ? <p className="panel">No hay usuarios para mostrar.</p>
      : inexistente ? <div className="panel">
        <p>No encontramos a ese usuario.</p>
        <button className="enlace" onClick={() => buscar('')}>Ver todos los usuarios</button>
      </div>
      : !resultados.length ? <h2 className="panel">No encontramos coincidencias</h2>
      : <div className="grid items-start gap-5 md:grid-cols-[13rem_1fr]">
        <nav className="panel personas" aria-label="Usuarios registrados">
          <h2>Usuarios</h2>
          {resultados.map(u => <button key={u.id} aria-pressed={seleccion?.id === u.id}
            onClick={() => elegir(u.id)}>{u.nombre}</button>)}
          {seleccion && <button className="enlace" onClick={() => elegir(null)}>
            {texto.trim() ? 'Ver todas las coincidencias' : 'Mostrar todos'}
          </button>}
        </nav>
        <div className="grid min-w-0 gap-5">{visibles.map(u => <Historial key={u.id} usuario={u} />)}</div>
      </div>}
  </>;
}
