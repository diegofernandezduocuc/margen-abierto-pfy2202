import { cargarCatalogo, cargarFicha, cargarUsuarios } from '../src/biblioteca/api';

beforeEach(() => { globalThis.fetch = jest.fn(); });
afterEach(() => { delete globalThis.fetch; jest.useRealTimers(); });

function responder(data) {
  fetch.mockResolvedValue({ ok: true, json: async () => data });
}

test('lee el catálogo por REST con una señal de cancelación', async () => {
  responder([]);
  await expect(cargarCatalogo()).resolves.toEqual([]);
  expect(fetch).toHaveBeenCalledWith('./api/libros', expect.objectContaining({ signal: expect.anything() }));
});

test('envía una consulta GraphQL con variables y admite libro no encontrado', async () => {
  responder({ data: { libro: null } });
  await expect(cargarFicha('no-existe')).resolves.toBeNull();
  const [url, peticion] = fetch.mock.calls[0];
  expect(url).toBe('./api/graphql');
  expect(peticion.method).toBe('POST');
  expect(JSON.parse(peticion.body)).toMatchObject({ variables: { id: 'no-existe' }, query: expect.stringContaining('FichaLibro') });
});

test('obtiene el historial por GraphQL', async () => {
  responder({ data: { usuarios: [] } });
  await expect(cargarUsuarios()).resolves.toEqual([]);
});

test.each([
  [cargarCatalogo, {}, 'no es válida'],
  [cargarFicha, { data: {} }, 'no contiene la ficha'],
  [cargarUsuarios, { data: {} }, 'no es válida'],
  [cargarUsuarios, {}, 'no contiene datos'],
  [cargarUsuarios, { errors: [{ message: 'Consulta no disponible' }] }, 'Consulta no disponible'],
])('rechaza una respuesta incorrecta del servicio (caso %#)', async (cargar, respuesta, mensaje) => {
  responder(respuesta);
  await expect(cargar()).rejects.toThrow(mensaje);
});

test('conserva el motivo HTTP', async () => {
  fetch.mockResolvedValue({ ok: false, status: 503 });
  await expect(cargarCatalogo()).rejects.toThrow('HTTP 503');
});

test('cancela una consulta detenida y distingue la demora de otros errores', async () => {
  jest.useFakeTimers();
  fetch.mockImplementation((_url, { signal }) => new Promise((_, reject) =>
    signal.addEventListener('abort', () => reject(new DOMException('Cancelada', 'AbortError')))
  ));
  const promesa = expect(cargarCatalogo()).rejects.toThrow('tardó demasiado');
  jest.advanceTimersByTime(10000);
  await promesa;
});
