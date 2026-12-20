import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { HashRouter } from 'react-router';
import { crearTienda } from './biblioteca/estado';
import App from './App';
import './estilos.css';

const raiz = createRoot(document.getElementById('raiz'));

async function iniciar() {
  try {
    const { worker } = await import('./mocks/browser');
    await worker.start({
      serviceWorker: { url: './mockServiceWorker.js' },
      quiet: true, onUnhandledRequest: 'bypass',
    });
    raiz.render(
      <Provider store={crearTienda()}>
        <HashRouter useTransitions={false}><App /></HashRouter>
      </Provider>
    );
  } catch {
    raiz.render(<main className="marco panel" role="alert">
      <h1>No se pudo abrir el catálogo</h1>
      <p>Comprueba que la dirección use localhost o HTTPS.</p>
      <button className="accion" onClick={() => location.reload()}>Recargar</button>
    </main>);
  }
}
iniciar();
