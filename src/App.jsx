import { useEffect } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router';
import Catalogo from './Catalogo';
import Usuarios from './Usuarios';
import { Ficha } from './Libro';
import { useUsuariosQuery } from './biblioteca/estado';

function MenuBiblioteca({ rutaCatalogo, origen, persona }) {
  const { data: lectores = [] } = useUsuariosQuery();
  return <aside className="menu-biblioteca" aria-label="Menú de la biblioteca">
    <p className="etiqueta">Consultas</p>
    <nav className="menu-principal" aria-label="Principal">
      <NavLink to={rutaCatalogo}>Catálogo</NavLink>
      <NavLink to="/usuarios" state={origen}>Usuarios y préstamos</NavLink>
    </nav>
    {lectores.length > 0 && <details className="menu-lectores" open>
      <summary>Ir al historial de un lector</summary>
      <nav className="accesos-lectores" aria-label="Accesos a lectores">
        {lectores.map(lector => <Link key={lector.id} to={`/usuarios?persona=${encodeURIComponent(lector.id)}`}
          state={origen} aria-label={`Ver historial de ${lector.nombre}`}
          aria-current={persona === lector.id ? 'page' : undefined}>{lector.nombre}</Link>)}
      </nav>
    </details>}
  </aside>;
}

export default function App() {
  const { pathname, search, state } = useLocation();
  const filtrosCatalogo = pathname === '/catalogo' ? search : (state?.search ?? '');
  const rutaCatalogo = `/catalogo${filtrosCatalogo}`;
  const origen = { search: filtrosCatalogo };
  const persona = pathname === '/usuarios' ? new URLSearchParams(search).get('persona') : null;
  useEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById('contenido').focus({ preventScroll: true });
  }, [pathname]);

  return <>
    <a href="#contenido" className="salto" onClick={evento => {
      evento.preventDefault();
      document.getElementById('contenido').focus();
    }}>Saltar al contenido</a>
    <header className="barra">
      <div className="marco flex flex-wrap items-center justify-between gap-3 py-4">
        <Link className="marca flex items-center gap-3" to={rutaCatalogo}>
          <img src="./identidad/margen-abierto.svg" width="46" height="46" alt="" />
          <span>Margen Abierto<small>Biblioteca Lecturas para Todos</small></span>
        </Link>
        <span className="tipo-panel">Panel de consulta</span>
      </div>
    </header>
    <div className="marco zona-trabajo min-h-[75vh] py-5 md:py-7">
      <MenuBiblioteca rutaCatalogo={rutaCatalogo} origen={origen} persona={persona} />
      <main className="min-w-0" id="contenido" tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Navigate replace to="/catalogo" />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/libros/:id" element={<Ficha />} />
        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="*" element={<div className="panel"><h1>Página no encontrada</h1>
          <Link className="enlace" to="/catalogo">Ir al catálogo</Link></div>} />
      </Routes>
      </main>
    </div>
    <footer className="barra"><div className="marco flex flex-wrap justify-between gap-2 py-5">
      <strong>Lecturas para Todos</strong><span>Los nombres y préstamos son ficticios.</span>
    </div></footer>
  </>;
}
