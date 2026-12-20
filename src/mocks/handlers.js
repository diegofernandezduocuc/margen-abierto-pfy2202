import { http, HttpResponse } from 'msw';
import { buildSchema, graphqlSync } from 'graphql';
import { listarLibros, listarUsuarios, buscarLibro } from '../biblioteca/consultas';

const schema = buildSchema(`
  type Query { libro(id: ID!): Libro, usuarios: [Usuario!]! }
  type Libro {
    id: ID!, titulo: String!, autor: String!, isbn: String!,
    genero: String!, sinopsis: String!, disponibles: Int!, prestadas: Int!,
    prestamosActivos: [PrestamoActivo!]!
  }
  type Persona { id: ID!, nombre: String! }
  type PrestamoActivo { id: ID!, fechaPrestamo: String!, fechaPrevista: String!, usuario: Persona! }
  type Usuario { id: ID!, nombre: String!, prestamos: [Prestamo!]! }
  type Referencia { id: ID!, titulo: String!, autor: String!, isbn: String! }
  type Prestamo {
    id: ID!, fechaPrestamo: String!, fechaPrevista: String!,
    fechaDevolucion: String, libro: Referencia!
  }
`);

export const handlers = [
  http.get('*/api/libros', () => HttpResponse.json(listarLibros())),
  http.post('*/api/graphql', async ({ request }) => {
    const { query, variables } = await request.json();
    const resultado = graphqlSync({
      schema, source: query, variableValues: variables,
      rootValue: { libro: ({ id }) => buscarLibro(id), usuarios: listarUsuarios },
    });
    return HttpResponse.json(resultado);
  }),
];
