import { configureStore } from '@reduxjs/toolkit';
import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { cargarCatalogo, cargarFicha, cargarUsuarios } from './api';

function consulta(cargar) {
  return async argumento => {
    try {
      return { data: await cargar(argumento) };
    } catch (error) {
      return { error: error.message };
    }
  };
}

const biblioteca = createApi({
  reducerPath: 'biblioteca',
  baseQuery: fakeBaseQuery(),
  endpoints: builder => ({
    catalogo: builder.query({ queryFn: consulta(cargarCatalogo) }),
    ficha: builder.query({ queryFn: consulta(cargarFicha) }),
    usuarios: builder.query({ queryFn: consulta(cargarUsuarios) }),
  }),
});

export const { useCatalogoQuery, useFichaQuery, useUsuariosQuery } = biblioteca;

export function crearTienda() {
  return configureStore({
    reducer: { biblioteca: biblioteca.reducer },
    middleware: predeterminados => predeterminados().concat(biblioteca.middleware),
  });
}
