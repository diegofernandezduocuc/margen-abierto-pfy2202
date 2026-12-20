async function solicitar(ruta, opciones) {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), 10000);
  try {
    const respuesta = await fetch(ruta, { ...opciones, signal: control.signal });
    if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}.`);
    return await respuesta.json();
  } catch (error) {
    if (control.signal.aborted) throw new Error('La consulta tardó demasiado.');
    throw error;
  } finally {
    clearTimeout(temporizador);
  }
}

async function consultar(query, variables = {}) {
  const { data, errors } = await solicitar('./api/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (errors?.length) throw new Error(errors[0].message);
  if (!data) throw new Error('La respuesta no contiene datos.');
  return data;
}

export async function cargarCatalogo() {
  const libros = await solicitar('./api/libros');
  if (!Array.isArray(libros)) throw new Error('La lista de libros no es válida.');
  return libros;
}

export async function cargarFicha(id) {
  const { libro } = await consultar(`query FichaLibro($id: ID!) {
    libro(id: $id) {
      id titulo autor isbn sinopsis genero disponibles prestadas
      prestamosActivos { id usuario { id nombre } fechaPrestamo fechaPrevista }
    }
  }`, { id });
  if (libro === undefined) throw new Error('La respuesta no contiene la ficha.');
  return libro;
}

export async function cargarUsuarios() {
  const { usuarios } = await consultar(`query UsuariosConPrestamos {
    usuarios {
      id nombre
      prestamos { id libro { id titulo autor isbn } fechaPrestamo fechaPrevista fechaDevolucion }
    }
  }`);
  if (!Array.isArray(usuarios)) throw new Error('La lista de usuarios no es válida.');
  return usuarios;
}
