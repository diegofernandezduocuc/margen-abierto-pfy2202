import { filtrarUsuarios } from '../src/biblioteca/catalogo';
import { filtrarLibros, mostrarFecha } from '../src/biblioteca/catalogo';
import { buscarLibro, listarLibros, listarUsuarios } from '../src/biblioteca/consultas';
import { libros, prestamos, usuarios as personasRegistradas } from '../src/biblioteca/datos';

test('muestra hasta diez coincidencias por género después de aplicar los filtros', () => {
  const varios = Array.from({ length: 13 }, (_, i) => ({
    titulo: `Tomo ${String(i).padStart(2, '0')}`, autor: 'Inés Abarca',
    isbn: String(i), genero: 'Novela', disponibles: i === 0 ? 0 : 1,
  }));
  const otro = { ...varios[0], titulo: 'Atlas', genero: 'Ciencia', disponibles: 1 };
  const visibles = filtrarLibros([...varios, otro], { texto: 'ines', soloDisponibles: true });
  expect(visibles).toHaveLength(11);
  expect(visibles.filter(l => l.genero === 'Novela')).toHaveLength(10);
  expect(visibles.map(l => l.titulo)).not.toContain('Tomo 00');
  expect(varios).toHaveLength(13);
});

test('busca por autor, título o ISBN y combina disponibilidad con género', () => {
  const catalogo = listarLibros();
  expect(filtrarLibros(catalogo, { texto: '  dracula ' }).map(l => l.id)).toEqual(['dracula']);
  expect(filtrarLibros(catalogo, { texto: '978-0141439846' }).map(l => l.id)).toEqual(['dracula']);
  expect(filtrarLibros(catalogo, { texto: 'inexistente' })).toEqual([]);
  expect(filtrarLibros(catalogo, { genero: 'Terror', soloDisponibles: true }).map(l => l.id))
    .toEqual(['frankenstein', 'la-vuelta-de-tuerca']);
});

test('mantiene inventario y préstamos coherentes en las dos consultas', () => {
  expect(libros).toHaveLength(10);
  const usuarios = listarUsuarios();
  for (const libro of listarLibros()) {
    const base = libros.find(l => l.id === libro.id);
    const activos = usuarios.flatMap(u => u.prestamos).filter(p => p.libro.id === libro.id && !p.fechaDevolucion);
    expect(libro.prestadas).toBe(activos.length);
    expect(libro.disponibles + libro.prestadas).toBe(base.ejemplares.length);
    expect(buscarLibro(libro.id)).toEqual(libro);
    expect(libro.prestamosActivos.map(p => p.id).sort()).toEqual(activos.map(p => p.id).sort());
    expect([...libro.isbn].reduce((s, n, i) => s + Number(n) * (i % 2 ? 3 : 1), 0) % 10).toBe(0);
  }
  const activos = prestamos.filter(p => !p.fechaDevolucion);
  expect(new Set(activos.map(p => p.ejemplarId)).size).toBe(activos.length);
  expect(buscarLibro('sin-registro')).toBeNull();
  expect(usuarios.find(u => u.id === 'emilia-arias').prestamos).toEqual([]);
});

test('distingue fechas registradas de devoluciones pendientes', () => {
  expect(mostrarFecha(null)).toBe('Pendiente');
  expect(mostrarFecha('2026-12-21')).toBe('21/12/2026');
});

test('conserva cada devolución y no asigna una copia a dos personas a la vez', () => {
  const copias = libros.flatMap(libro => libro.ejemplares);
  const historial = listarUsuarios();
  expect(new Set(copias).size).toBe(copias.length);
  expect(new Set(prestamos.map(p => p.id)).size).toBe(prestamos.length);
  expect(historial.flatMap(persona => persona.prestamos)).toHaveLength(prestamos.length);

  for (const p of prestamos) {
    const libro = libros.find(l => l.ejemplares.includes(p.ejemplarId));
    expect(libro).toBeDefined();
    expect(personasRegistradas.some(persona => persona.id === p.usuarioId)).toBe(true);
    expect(p.fechaPrestamo <= p.fechaPrevista).toBe(true);
    expect(!p.fechaDevolucion || p.fechaPrestamo <= p.fechaDevolucion).toBe(true);
    const registro = historial.find(persona => persona.id === p.usuarioId).prestamos.find(item => item.id === p.id);
    expect(registro).toMatchObject({
      fechaPrestamo: p.fechaPrestamo, fechaPrevista: p.fechaPrevista, fechaDevolucion: p.fechaDevolucion,
      libro: { id: libro.id, titulo: libro.titulo, autor: libro.autor, isbn: libro.isbn },
    });
    const asignacion = buscarLibro(libro.id).prestamosActivos.find(item => item.id === p.id);
    if (p.fechaDevolucion) expect(asignacion).toBeUndefined();
    else expect(asignacion.usuario.id).toBe(p.usuarioId);
  }
  for (const copia of copias) {
    const movimientos = prestamos.filter(p => p.ejemplarId === copia)
      .sort((a, b) => a.fechaPrestamo.localeCompare(b.fechaPrestamo));
    for (let i = 1; i < movimientos.length; i++) {
      const devolucionAnterior = movimientos[i - 1].fechaDevolucion;
      expect(devolucionAnterior !== null && devolucionAnterior <= movimientos[i].fechaPrestamo).toBe(true);
    }
  }
});

test('encuentra préstamos por título y usuarios por nombre sin distinguir tildes', () => {
  const usuarios = listarUsuarios();
  const porLibro = filtrarUsuarios(usuarios, '  DRAC ');
  expect(porLibro.map(u => u.nombre)).toEqual(expect.arrayContaining(['Valeria Soto', 'Tomás Fuentes']));
  expect(porLibro.flatMap(u => u.prestamos.map(p => p.libro.id))).toEqual(['dracula', 'dracula']);
  const porPersona = filtrarUsuarios(usuarios, 'matias');
  expect(porPersona).toEqual([usuarios.find(u => u.id === 'matias-rojas')]);
  expect(filtrarUsuarios(usuarios, '   ')).toBe(usuarios);
  expect(filtrarUsuarios(usuarios, 'sin coincidencias')).toEqual([]);
  expect(filtrarUsuarios(usuarios, 'emilia')[0].prestamos).toEqual([]);
});
