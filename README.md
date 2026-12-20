# Margen Abierto

**Diego Fernandez · Desarrollo Frontend II (PFY2202)**

Margen Abierto es el panel de consulta de la biblioteca Lecturas para Todos. Permite revisar la disponibilidad, los préstamos activos y el historial de cada lector. El acceso es directo y de solo lectura. Los usuarios y préstamos son ficticios.

## Ejecución local

Se requiere Node.js 22.12 o posterior y npm. La primera instalación necesita conexión a internet para descargar las dependencias y el ejecutable de Cypress.

Desde la carpeta que contiene `package.json`, ejecutar:

```sh
npm ci
npm run dev
```

Abrir la dirección local que indica Vite. La aplicación usa un service worker y requiere un servidor local o HTTPS. Abrir `index.html` con doble clic impide que se inicien los servicios simulados.

Para revisar la versión compilada:

```sh
npm run build
npm run preview
```

## Consultas

- **Catálogo.** La búsqueda admite título, autor o ISBN con o sin guiones. Los indicadores abren todos los títulos, los que tienen ejemplares disponibles o los que tienen préstamos activos. Las cifras corresponden a toda la colección. Se muestran hasta diez libros por género.
- **Ficha del libro.** La portada y el título abren el detalle. Desde los préstamos activos se puede acceder al historial de cada persona. El enlace de regreso conserva los filtros del catálogo, incluso después de consultar el historial de un usuario.
- **Usuarios y préstamos.** El menú permite abrir el historial de un lector directamente. También se puede buscar por persona o título, incluidas las devoluciones. Las fechas siguen el formato DD/MM/AAAA. «Pendiente» indica que el ejemplar aún no se ha devuelto.

## Organización

La interfaz utiliza React y Tailwind CSS. React Router define las rutas en `src/App.jsx`. React Redux conecta las vistas con la tienda de Redux Toolkit. RTK Query administra los datos de las consultas, la carga y los errores en `src/biblioteca/estado.js`.

El cliente de `src/biblioteca/api.js` consulta el catálogo por REST (`GET /api/libros`) y solicita las fichas e historiales por GraphQL (`POST /api/graphql`, operaciones `FichaLibro` y `UsuariosConPrestamos`). MSW intercepta las solicitudes en el navegador. Los servicios de `src/mocks/handlers.js` usan los mismos registros de libros, ejemplares, usuarios y préstamos. No se necesita instalar un servidor adicional de datos.

## Pruebas

| Comando | Función |
| --- | --- |
| `npm run lint` | Revisión del código con ESLint. |
| `npm test` | Pruebas unitarias y de componentes con Jest y React Testing Library. |
| `npm run test:coverage` | Pruebas con cobertura e informe en `cobertura/unitarias/lcov-report/index.html`. |
| `npm run test:e2e` | Recorridos en Cypress con informe en `cobertura/e2e/index.html`. |

El comando de Cypress inicia su propio servidor en el puerto 4173. Si la vista previa está usando ese puerto, detenerla con Ctrl+C antes de ejecutar las pruebas. Los informes de ambas suites se generan por separado.

[Créditos de imágenes y tipografías](CREDITOS.md)
