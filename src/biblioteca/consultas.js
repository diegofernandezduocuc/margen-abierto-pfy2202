import { libros, prestamos, usuarios } from './datos';

export function listarLibros() {
  return libros.map(({ ejemplares, ...libro }) => {
    const prestamosActivos = prestamos
      .filter(p => !p.fechaDevolucion && ejemplares.includes(p.ejemplarId))
      .map(({ id, fechaPrestamo, fechaPrevista, usuarioId }) => ({
        id, fechaPrestamo, fechaPrevista, usuario: usuarios.find(u => u.id === usuarioId),
      }));
    return {
      ...libro, prestamosActivos,
      prestadas: prestamosActivos.length,
      disponibles: ejemplares.length - prestamosActivos.length,
    };
  });
}

export function buscarLibro(id) {
  return listarLibros().find(libro => libro.id === id) ?? null;
}

export function listarUsuarios() {
  return usuarios.map(usuario => ({
    ...usuario,
    prestamos: prestamos
      .filter(p => p.usuarioId === usuario.id)
      .sort((a, b) => b.fechaPrestamo.localeCompare(a.fechaPrestamo))
      .map(({ ejemplarId, ...registro }) => {
        const { id, titulo, autor, isbn } = libros.find(l => l.ejemplares.includes(ejemplarId));
        return { ...registro, libro: { id, titulo, autor, isbn } };
      }),
  }));
}
