import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import App from '../src/App';
import { crearTienda } from '../src/biblioteca/estado';
import { buscarLibro, listarLibros, listarUsuarios } from '../src/biblioteca/consultas';
import { cargarCatalogo, cargarFicha, cargarUsuarios } from '../src/biblioteca/api';

jest.mock('../src/biblioteca/api');

beforeEach(() => {
  jest.resetAllMocks();
  window.scrollTo = jest.fn();
  cargarCatalogo.mockImplementation(async () => listarLibros());
  cargarFicha.mockImplementation(async id => buscarLibro(id));
  cargarUsuarios.mockImplementation(async () => listarUsuarios());
});

function abrir(ruta = '/catalogo') {
  const user = userEvent.setup();
  render(<Provider store={crearTienda()}><MemoryRouter useTransitions={false} initialEntries={[ruta]}><App /></MemoryRouter></Provider>);
  return user;
}

test('filtra, muestra prestatarios y conserva búsqueda al volver de la ficha', async () => {
  const user = abrir('/');
  await screen.findByText('10 libros encontrados');
  const resumen = within(screen.getByRole('region', { name: 'Resumen de la colección' }));
  const catalogo = listarLibros();
  const cifras = resumen.getAllByRole('definition').map(dato => Number(dato.textContent));
  expect(cifras).toEqual([
    catalogo.length,
    catalogo.reduce((total, libro) => total + libro.disponibles, 0),
    catalogo.reduce((total, libro) => total + libro.prestadas, 0),
  ]);
  await user.click(screen.getByRole('link', { name: 'Saltar al contenido' }));
  expect(screen.getByRole('main')).toHaveFocus();
  expect(screen.getByRole('link', { name: /Margen Abierto/ })).toBeVisible();
  await user.selectOptions(screen.getByLabelText('Género'), 'Terror');
  expect(screen.getByText('3 libros encontrados')).toBeVisible();
  await user.click(screen.getByLabelText('Solo disponibles'));
  expect(screen.getByText('2 libros encontrados')).toBeVisible();
  expect(resumen.getAllByRole('definition').map(dato => Number(dato.textContent))).toEqual(cifras);
  await user.type(screen.getByRole('searchbox'), 'frankenstein');
  const tarjeta = screen.getByRole('article');
  expect(within(tarjeta).getByText('Terror')).toBeVisible();
  await user.click(within(tarjeta).getByText('Ver préstamos activos'));
  expect(within(tarjeta).getByRole('link', { name: 'Inés Campos' })).toBeVisible();
  await user.click(within(tarjeta).getByRole('link', { name: 'Ver ficha de Frankenstein' }));
  await screen.findByRole('heading', { name: 'Frankenstein', level: 1 });
  expect(screen.getByRole('heading', { name: 'Préstamos activos' })).toBeVisible();
  await user.click(screen.getByRole('link', { name: 'Volver al catálogo' }));
  expect(screen.getByRole('searchbox')).toHaveValue('frankenstein');
  await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
  expect(screen.getByText('10 libros encontrados')).toBeVisible();
});

test('muestra un estado vacío y permite recuperar el catálogo', async () => {
  const user = abrir('/catalogo?buscar=!!!');
  await screen.findByRole('heading', { name: 'No encontramos libros' });
  await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
  expect(screen.getByText('10 libros encontrados')).toBeVisible();
});

test('permite reintentar el catálogo sin perder el motivo del error', async () => {
  cargarCatalogo.mockRejectedValueOnce(new Error('HTTP 503'));
  const user = abrir();
  expect(await screen.findByRole('alert')).toHaveTextContent('HTTP 503');
  await user.click(screen.getByRole('button', { name: 'Volver a intentar' }));
  expect(await screen.findByText('10 libros encontrados')).toBeVisible();
});

test('conecta la ficha con el historial del usuario y distingue devoluciones', async () => {
  const user = abrir('/libros/frankenstein');
  await user.click(await screen.findByRole('link', { name: 'Inés Campos' }));
  await screen.findByRole('heading', { name: 'Inés Campos' });
  expect(screen.getByText('Pendiente')).toBeVisible();
  expect(screen.getByText('Devuelto')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Emilia Arias' }));
  expect(screen.getByText('No tiene préstamos registrados.')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Mostrar todos' }));
  expect(screen.getByRole('heading', { name: 'Matías Rojas' })).toBeVisible();
});

test('da una salida útil cuando un enlace no corresponde a un registro', async () => {
  abrir('/libros/inexistente');
  expect(await screen.findByRole('heading', { name: 'Libro no encontrado' })).toBeVisible();
});

test('informa una sección inexistente sin bloquear navegación', () => {
  abrir('/otro-lugar');
  expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
});

test('advierte si el usuario no existe', async () => {
  const user = abrir('/usuarios?persona=no-existe');
  expect(await screen.findByText('No encontramos a ese usuario.')).toBeVisible();
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('0 usuarios encontrados');
  await user.click(screen.getByRole('button', { name: 'Ver todos los usuarios' }));
  expect(screen.getAllByRole('article')).toHaveLength(5);
});

test('permite reintentar usuarios y distingue una colección vacía', async () => {
  cargarUsuarios.mockRejectedValueOnce(new Error('Servicio no disponible')).mockResolvedValueOnce([]);
  const user = abrir('/usuarios');
  expect(await screen.findByRole('alert')).toHaveTextContent('Servicio no disponible');
  await user.click(screen.getByRole('button', { name: 'Volver a intentar' }));
  expect(await screen.findByText('No hay usuarios para mostrar.')).toBeVisible();
});

test('mantiene el título visible cuando una portada no carga', async () => {
  abrir('/libros/el-jardin-secreto');
  await screen.findByRole('heading', { name: 'El jardín secreto', level: 1 });
  const img = document.querySelector('.portada img');
  img.dispatchEvent(new Event('error', { bubbles: false }));
  expect(img).toHaveAttribute('hidden');
  expect(screen.getByText('No hay ejemplares en préstamo.')).toBeVisible();
});

test('busca en todos los préstamos desde el historial de un usuario', async () => {
  const user = abrir('/usuarios?persona=ines-campos');
  await screen.findByRole('heading', { name: 'Inés Campos' });
  const buscar = screen.getByRole('searchbox', { name: 'Buscar por libro o usuario' });
  await user.type(buscar, 'drac');
  expect(screen.getByRole('status')).toHaveTextContent('2 usuarios encontrados');
  expect(screen.queryByRole('heading', { name: 'Inés Campos' })).not.toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: 'Drácula' })).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'Tomás Fuentes' }));
  expect(screen.getAllByRole('link', { name: 'Drácula' })).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: 'Ver todas las coincidencias' }));
  expect(screen.getAllByRole('link', { name: 'Drácula' })).toHaveLength(2);
  await user.clear(buscar);
  await user.type(buscar, 'matias');
  expect(screen.getByRole('heading', { name: 'Matías Rojas' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Sub terra' })).toBeVisible();
  await user.type(buscar, ' sin coincidencias');
  expect(screen.getByRole('heading', { name: 'No encontramos coincidencias' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }));
  expect(buscar).toHaveValue('');
  expect(screen.getByRole('heading', { name: 'Inés Campos' })).toBeVisible();
});

test.each([
  ['terror', 'Terror', 3],
  ['CIENCIA FICCION', 'Ciencia ficción', 1],
  ['desconocido', '', 10],
])('el género de la URL coincide con el selector para %s', async (entrada, opcion, cantidad) => {
  abrir('/catalogo?genero=' + encodeURIComponent(entrada));
  expect(await screen.findByLabelText('Género')).toHaveValue(opcion);
  expect(screen.getAllByRole('article')).toHaveLength(cantidad);
});

test('distingue una copia disponible de varias', async () => {
  abrir('/catalogo?genero=Terror');
  expect(await screen.findByText('1 disponible · 2 en préstamo')).toBeVisible();
  expect(screen.getByText('0 disponibles · 2 en préstamo')).toBeVisible();
  expect(screen.queryByText(/^1 disponibles/)).not.toBeInTheDocument();
});

test('una selección incompatible deja visibles las coincidencias de la búsqueda', async () => {
  abrir('/usuarios?persona=ines-campos&buscar=drac');
  expect(await screen.findByText('2 usuarios encontrados')).toBeVisible();
  expect(screen.getAllByRole('article')).toHaveLength(2);
  expect(screen.getByText(/La persona seleccionada/)).toBeVisible();
});

test('conserva los filtros al recorrer ficha, historial y libro', async () => {
  const user = abrir('/catalogo?genero=Terror&buscar=frank&disponibles=1');
  await user.click(await screen.findByLabelText('Ver ficha de Frankenstein'));
  await user.click(await screen.findByRole('link', { name: 'Inés Campos' }));
  await user.click(await screen.findByRole('button', { name: 'Matías Rojas' }));
  await user.click(screen.getByRole('link', { name: 'Sub terra' }));
  await user.click(await screen.findByRole('link', { name: 'Volver al catálogo' }));
  expect(await screen.findByLabelText('Género')).toHaveValue('Terror');
  expect(screen.getByLabelText('Solo disponibles')).toBeChecked();
  expect(screen.getByRole('searchbox')).toHaveValue('frank');
  expect(screen.getAllByRole('article')).toHaveLength(1);
});

test('conserva el género desde los préstamos de una tarjeta', async () => {
  const user = abrir('/catalogo?genero=Terror');
  const tarjeta = (await screen.findByLabelText('Ver ficha de Drácula')).closest('article');
  await user.click(within(tarjeta).getByText('Ver préstamos activos'));
  await user.click(within(tarjeta).getByRole('link', { name: 'Valeria Soto' }));
  await screen.findByRole('heading', { name: 'Valeria Soto' });
  await user.click(screen.getByRole('link', { name: 'Catálogo' }));
  expect(await screen.findByLabelText('Género')).toHaveValue('Terror');
});

test('la navegación principal y el logo conservan los filtros del catálogo', async () => {
  const user = abrir('/catalogo?genero=Terror&buscar=frank&disponibles=1');
  await screen.findByRole('heading', { name: 'Catálogo de libros' });
  await user.click(screen.getByRole('link', { name: 'Catálogo', exact: true }));
  expect(screen.getByRole('searchbox')).toHaveValue('frank');
  await user.click(screen.getByRole('link', { name: 'Ver ficha de Frankenstein' }));
  await screen.findByRole('heading', { name: 'Frankenstein', level: 1 });
  await user.click(screen.getByRole('link', { name: /Margen Abierto/ }));
  expect(await screen.findByRole('searchbox')).toHaveValue('frank');
  expect(screen.getByLabelText('Género')).toHaveValue('Terror');
  expect(screen.getByLabelText('Solo disponibles')).toBeChecked();
});

test('los indicadores abren tres consultas distintas sin alterar los totales', async () => {
  const user = abrir('/catalogo?genero=Terror');
  const resumen = await screen.findByRole('region', { name: 'Resumen de la colección' });
  const cifras = () => within(resumen).getAllByRole('definition').map(dato => dato.textContent);
  expect(cifras()).toEqual(['10','19','6']);
  expect(screen.getAllByRole('article')).toHaveLength(3);
  await user.click(within(resumen).getByRole('button', { name: 'Ver libros con ejemplares en préstamo' }));
  expect(screen.getAllByRole('article')).toHaveLength(4);
  expect(screen.getByText('Con préstamos activos')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Drácula' })).toBeVisible();
  await user.click(within(resumen).getByRole('button', { name: 'Ver libros con ejemplares disponibles' }));
  expect(screen.getAllByRole('article')).toHaveLength(9);
  expect(screen.getByLabelText('Solo disponibles')).toBeChecked();
  expect(screen.queryByRole('heading', { name: 'Drácula' })).not.toBeInTheDocument();
  await user.click(within(resumen).getByRole('button', { name: 'Ver todos los títulos' }));
  expect(screen.getAllByRole('article')).toHaveLength(10);
  expect(cifras()).toEqual(['10','19','6']);
});

test('el menú abre un historial directamente desde el catálogo y conserva los filtros', async () => {
  const user = abrir('/catalogo?buscar=frank');
  const acceso = await screen.findByRole('link', { name: 'Ver historial de Inés Campos' });
  await user.click(acceso);
  expect(await screen.findByRole('heading', { name: 'Inés Campos' })).toBeVisible();
  expect(acceso).toHaveAttribute('aria-current','page');
  await user.click(screen.getByRole('link', { name: 'Catálogo', exact: true }));
  expect(await screen.findByRole('searchbox')).toHaveValue('frank');
});
