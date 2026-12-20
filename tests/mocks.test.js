import { handlers } from '../src/mocks/handlers';
import { cargarCatalogo, cargarFicha, cargarUsuarios } from '../src/biblioteca/api';

jest.mock('msw', () => ({
  http: { get: (_, fn) => fn, post: (_, fn) => fn },
  HttpResponse: { json: data => ({ ok: true, json: async () => data }) },
}));

afterEach(() => { delete globalThis.fetch; });

test('REST y GraphQL coinciden en los préstamos activos de cada libro', async () => {
  const [get, post] = handlers;
  globalThis.fetch = jest.fn((url, opciones) => url.endsWith('libros')
    ? get() : post({ request: { json: async () => JSON.parse(opciones.body) } }));
  const usuarios = await cargarUsuarios();
  for (const libro of await cargarCatalogo()) {
    const ficha = await cargarFicha(libro.id);
    expect(ficha).toEqual(libro);
    for (const p of ficha.prestamosActivos) {
      const persona = usuarios.find(u => u.id === p.usuario.id);
      expect(persona.prestamos.find(registro => registro.id === p.id).libro.id).toBe(libro.id);
    }
  }
  expect(await cargarFicha('inexistente')).toBeNull();
});

test('el esquema rechaza los campos que no existen', async () => {
  const respuesta = await handlers[1]({ request: { json: () => ({ query: '{ usuarios { inexistente } }' }) } });
  expect((await respuesta.json()).errors).toHaveLength(1);
});
