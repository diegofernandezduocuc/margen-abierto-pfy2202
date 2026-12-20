describe('Catálogo de la biblioteca', () => {
  beforeEach(() => {
    cy.viewport(1280, 900);
    cy.visit('/#/catalogo');
    cy.contains('10 libros encontrados').should('be.visible');
  });

  it('combina género y disponibilidad y conserva los filtros al volver', () => {
    cy.contains('label', 'Género').find('select').select('Terror');
    cy.contains('3 libros encontrados').should('be.visible');
    cy.contains('label', 'Solo disponibles').find('input').click();
    cy.contains('2 libros encontrados').should('be.visible');
    cy.get('input[type=search]').type('frankenstein');
    cy.get('[aria-label="Ver ficha de Frankenstein"]').click();
    cy.contains('h1', 'Frankenstein').should('be.visible');
    cy.contains('a', 'Volver al catálogo').click();
    cy.get('input[type=search]').should('have.value', 'frankenstein');
    cy.contains('button', 'Limpiar filtros').click();
    cy.contains('10 libros encontrados').should('be.visible');
  });

  it('busca por ISBN y permite recuperar resultados tras una búsqueda vacía', () => {
    cy.get('input[type=search]').type('978-0141439846');
    cy.contains('1 libro encontrado').should('be.visible');
    cy.contains('h2', 'Drácula').should('be.visible');
    cy.get('input[type=search]').clear().type('No existe este título');
    cy.contains('No encontramos libros').should('be.visible');
    cy.contains('button', 'Limpiar filtros').click();
    cy.contains('10 libros encontrados').should('be.visible');
  });

  it('muestra el inventario y los prestatarios desde el listado', () => {
    cy.contains('label', 'Género').find('select').select('Terror');
    cy.contains('h2', 'Drácula').closest('article').within(() => {
      cy.contains('ISBN 9780141439846').should('be.visible');
      cy.contains('0 disponibles · 2 en préstamo').should('be.visible');
      cy.contains('summary', 'Ver préstamos activos').click();
      cy.contains('a', 'Valeria Soto').should('be.visible');
      cy.contains('a', 'Tomás Fuentes').should('be.visible');
    });
  });

  it('muestra el catálogo sin desbordamiento horizontal en el celular', () => {
    cy.viewport(390, 844);
    cy.get('[aria-label="Ver ficha de Don Quijote de la Mancha"]').should('be.visible');
    cy.document().then(documento => {
      expect(documento.documentElement.scrollWidth).to.be.at.most(390);
    });
  });
});
