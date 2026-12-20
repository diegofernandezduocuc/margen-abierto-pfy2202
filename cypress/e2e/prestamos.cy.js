describe('Préstamos y fichas', () => {
  it('mantiene el préstamo devuelto en el historial sin descontar una copia del catálogo', () => {
    cy.visit('/#/usuarios?persona=ines-campos');
    cy.contains('h2', 'Inés Campos').should('be.visible');
    cy.contains('h3', 'Orgullo y prejuicio').closest('li').within(() => {
      cy.contains('Devuelto').should('be.visible');
      cy.contains('02/12/2026').should('be.visible');
      cy.contains('a', 'Orgullo y prejuicio').click();
    });
    cy.contains('h1', 'Orgullo y prejuicio').should('be.visible');
    cy.contains('3 disponibles · 0 en préstamo').should('be.visible');
    cy.contains('No hay ejemplares en préstamo.').should('be.visible');
    cy.contains('a', 'Volver al catálogo').click();
    cy.contains('h2', 'Orgullo y prejuicio').closest('article').within(() => {
      cy.contains('3 disponibles · 0 en préstamo').should('be.visible');
    });
  });

  it('muestra las copias prestadas y abre el historial del usuario', () => {
    cy.visit('/#/libros/frankenstein');
    cy.contains('h1', 'Frankenstein').should('be.visible');
    cy.contains('h2', 'Disponibilidad').should('be.visible');
    cy.contains('p', 'ISBN 9780141439471').should('be.visible');
    cy.get('article').contains('a', 'Inés Campos').click();
    cy.contains('h2', 'Inés Campos').should('be.visible');
    cy.contains('Pendiente').should('be.visible');
    cy.contains('Devuelto').should('be.visible');
    cy.contains('a', 'Frankenstein').should('be.visible');
  });

  it('distingue usuarios sin historial y permite volver a la lista completa', () => {
    cy.visit('/#/usuarios');
    cy.contains('h1', 'Usuarios y préstamos').should('be.visible');
    cy.contains('button', 'Emilia Arias').click();
    cy.contains('No tiene préstamos registrados.').should('be.visible');
    cy.contains('button', 'Mostrar todos').click();
    cy.contains('h2', 'Inés Campos').should('be.visible');
    cy.contains('h2', 'Matías Rojas').should('be.visible');
  });

  it('encuentra préstamos por título y luego por el nombre del usuario', () => {
    cy.visit('/#/usuarios?persona=ines-campos');
    cy.contains('h2', 'Inés Campos').should('be.visible');
    cy.get('input[type=search]').type('drac');
    cy.contains('2 usuarios encontrados').should('be.visible');
    cy.contains('h2', 'Valeria Soto').should('be.visible');
    cy.contains('h2', 'Tomás Fuentes').should('be.visible');
    cy.get('article').find('h3').should('have.length', 2).each(titulo => {
      expect(titulo.text()).to.equal('Drácula');
    });
    cy.get('input[type=search]').clear().type('matias');
    cy.contains('1 usuario encontrado').should('be.visible');
    cy.contains('h2', 'Matías Rojas').should('be.visible');
    cy.contains('a', 'Sub terra').should('be.visible');
    cy.contains('Devolución prevista').should('be.visible');
    cy.get('input[type=search]').type(' sin coincidencias');
    cy.contains('No encontramos coincidencias').should('be.visible');
    cy.contains('button', 'Limpiar búsqueda').click();
    cy.contains('h2', 'Inés Campos').should('be.visible');
  });

  it('responde a una ficha inexistente y permite regresar al catálogo', () => {
    cy.visit('/#/libros/inexistente');
    cy.contains('h1', 'Libro no encontrado').should('be.visible');
    cy.contains('a', 'Volver al catálogo').click();
    cy.contains('10 libros encontrados').should('be.visible');
  });
});
