import { createServer } from 'vite';
import cypress from 'cypress';

// Cerrar Vite directamente permite ejecutar las pruebas en Windows sin WMIC.
// Evitar que Vite cierre el servidor al terminar la entrada estándar en ejecuciones sin terminal.
process.env.CI = 'true';
const servidor = await createServer({
  mode: 'cobertura',
  server: { host: '127.0.0.1', port: 4173, strictPort: true },
});

try {
  await servidor.listen();
  servidor.printUrls();
  const resultado = await cypress.run();
  console.log('Pruebas aprobadas en Cypress', resultado.totalPassed, 'de', resultado.totalTests);
  if (resultado.failures || resultado.totalFailed || !resultado.totalTests) {
    throw new Error(resultado.message || 'Cypress no completó las pruebas correctamente.');
  }
} finally {
  await servidor.close();
}
