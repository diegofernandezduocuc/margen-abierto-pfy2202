import { useSearchParams } from 'react-router';
import { useCatalogoQuery } from './biblioteca/estado';
import { filtrarLibros, resolverGenero } from './biblioteca/catalogo';
import { Tarjeta } from './Libro';
import Estado from './Estado';

function Resumen({ libros, modo, elegir }) {
  const disponibles = libros.reduce((suma, l) => suma + l.disponibles, 0);
  const prestados = libros.reduce((suma, l) => suma + l.prestadas, 0);
  const cifras = [
    ['todos', 'Títulos', libros.length, 'Ver todos los títulos'],
    ['disponibles', 'Ejemplares disponibles', disponibles, 'Ver libros con ejemplares disponibles'],
    ['prestados', 'Ejemplares en préstamo', prestados, 'Ver libros con ejemplares en préstamo'],
  ];
  return <section aria-label="Resumen de la colección">
    <dl className="cifras">
      {cifras.map(([clave, etiqueta, cantidad, accion]) => <div className="cifra" key={clave}>
        <dt>{etiqueta}</dt>
        <dd><button aria-label={accion} aria-pressed={modo === clave} onClick={() => elegir(clave)}>{cantidad}</button></dd>
      </div>)}
    </dl>
  </section>;
}

export default function Catalogo() {
  const [params, actualizar] = useSearchParams();
  const consulta = useCatalogoQuery();
  if (!consulta.isSuccess) return <Estado consulta={consulta} />;

  const libros = consulta.data;
  const generos = [...new Set(libros.map(l => l.genero))].sort();
  const genero = resolverGenero(generos, params.get('genero') ?? '');
  const texto = params.get('buscar') ?? '';
  const soloDisponibles = params.get('disponibles') === '1';
  const soloPrestados = !soloDisponibles && params.get('prestados') === '1';
  const modo = soloDisponibles ? 'disponibles' : soloPrestados ? 'prestados' : 'todos';
  const visibles = filtrarLibros(libros, { genero, texto, soloDisponibles, soloPrestados });

  function cambiar(clave, valor) {
    const filtros = new URLSearchParams(params);
    if (valor) filtros.set(clave, valor);
    else filtros.delete(clave);
    if (clave === 'disponibles') filtros.delete('prestados');
    actualizar(filtros, { replace: true });
  }

  function elegirResumen(opcion) {
    actualizar(opcion === 'todos' ? {} : { [opcion]: '1' });
  }

  return <>
    <header className="presentacion">
      <figure>
        <img src="./identidad/el-raton-de-biblioteca.webp" alt="Un lector en una escalera frente a los estantes de una biblioteca" />
        <figcaption>El ratón de biblioteca · Carl Spitzweg</figcaption>
      </figure>
      <div className="texto-portada">
        <p className="etiqueta">Inventario bibliotecario</p>
        <h1>Catálogo de libros</h1>
        <p>Consulta existencias y préstamos activos.</p>
      </div>
    </header>
    <Resumen libros={libros} modo={modo} elegir={elegirResumen} />
    <section aria-label="Filtros del catálogo" className="panel mt-4 grid items-end gap-4 md:grid-cols-[2fr_1fr_auto]">
      <label>Buscar libro
        <input type="search" value={texto} placeholder="Título, autor o ISBN" onChange={e => cambiar('buscar', e.target.value)} />
      </label>
      <label>Género
        <select value={genero} onChange={e => cambiar('genero', e.target.value)}>
          <option value="">Todos los géneros</option>
          {generos.map(g => <option key={g}>{g}</option>)}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={soloDisponibles} onChange={e => cambiar('disponibles', e.target.checked ? '1' : '')} />
        Solo disponibles
      </label>
    </section>
    <div className="flex items-center justify-between gap-2 py-5">
      <p role="status">{visibles.length} {visibles.length === 1 ? 'libro encontrado' : 'libros encontrados'}</p>
      {soloPrestados && <span className="filtro-activo">Con préstamos activos</span>}
      {params.size > 0 && <button className="enlace" onClick={() => actualizar({}, { replace: true })}>Limpiar filtros</button>}
    </div>
    {visibles.length ? <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {visibles.map(libro => <Tarjeta key={libro.id} libro={libro} />)}
    </div> : <div className="panel"><h2>No encontramos libros</h2><p>Prueba con otro título o cambia los filtros.</p></div>}
  </>;
}
