function normalizar(valor) {
  return valor.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

export function resolverGenero(generos, valor) {
  return generos.find(g => normalizar(g) === normalizar(valor)) ?? '';
}

export function filtrarLibros(libros, { texto = '', genero, soloDisponibles, soloPrestados } = {}) {
  const buscar = normalizar(texto);
  const isbn = buscar.replace(/[\s-]/g, '');
  const cantidades = new Map();
  return [...libros].sort((a, b) => a.titulo.localeCompare(b.titulo, 'es')).filter(libro => {
    if (genero && libro.genero !== genero) return false;
    if (soloDisponibles && !libro.disponibles) return false;
    if (soloPrestados && !libro.prestadas) return false;
    const coincide = normalizar(libro.titulo).includes(buscar) || normalizar(libro.autor).includes(buscar);
    if (!coincide && !(isbn && libro.isbn.includes(isbn))) return false;
    const cantidad = cantidades.get(libro.genero) ?? 0;
    if (cantidad >= 10) return false;
    cantidades.set(libro.genero, cantidad + 1);
    return true;
  });
}

export function filtrarUsuarios(usuarios, texto) {
  const buscar = normalizar(texto);
  if (!buscar) return usuarios;
  return usuarios.flatMap(usuario => {
    if (normalizar(usuario.nombre).includes(buscar)) return [usuario];
    const prestamos = usuario.prestamos.filter(p => normalizar(p.libro.titulo).includes(buscar));
    return prestamos.length ? [{ ...usuario, prestamos }] : [];
  });
}

export function mostrarFecha(fecha) {
  return fecha ? fecha.split('-').reverse().join('/') : 'Pendiente';
}
