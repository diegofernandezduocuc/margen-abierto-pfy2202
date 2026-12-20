describe('Enlaces compartidos', () => {
  it('reconoce el género en minúsculas y muestra la cantidad en singular', () => {
    cy.visit('/#/catalogo?genero=terror');
    cy.get('select').should('have.value', 'Terror');
    cy.get('article').should('have.length', 3);
    cy.contains('1 disponible · 2 en préstamo').should('be.visible');
  });

  it('descarta un género que no está en el catálogo', () => {
    cy.visit('/#/catalogo?genero=desconocido');
    cy.get('select').should('have.value', '');
    cy.get('article').should('have.length', 10);
  });

  it('muestra los historiales que coinciden con el título aunque cambie el usuario', () => {
    cy.viewport(320, 740);
    cy.visit('/#/usuarios?persona=ines-campos&buscar=drac');
    cy.contains('2 usuarios encontrados').should('be.visible');
    cy.get('article').should('have.length', 2);
    cy.contains('button', 'Valeria Soto').click();
    cy.get('article').should('have.length', 1);
    cy.contains('button', 'Ver todas las coincidencias').click();
    cy.get('article').should('have.length', 2);
    cy.document().then(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(320));
  });
});

describe('Navegación entre libros y usuarios', () => {
  it('permite recuperar la lista ante un usuario inexistente', () => {
    cy.visit('/#/usuarios?persona=no-existe');
    cy.contains('No encontramos a ese usuario.').should('be.visible');
    cy.get('article').should('not.exist');
    cy.contains('button', 'Ver todos los usuarios').click();
    cy.get('article').should('have.length', 5);
  });

  it('mantiene los filtros al consultar el historial desde la ficha', () => {
    cy.visit('/#/catalogo?genero=Terror&buscar=frank&disponibles=1');
    cy.get('[aria-label="Ver ficha de Frankenstein"]').click();
    cy.get('article').contains('a', 'Inés Campos').click();
    cy.contains('button', 'Matías Rojas').click();
    cy.contains('a', 'Sub terra').click();
    cy.contains('a', 'Volver al catálogo').click();
    cy.get('select').should('have.value', 'Terror');
    cy.get('input[type=search]').should('have.value', 'frank');
    cy.get('input[type=checkbox]').should('be.checked');
    cy.get('article').should('have.length', 1);
  });
});

describe('Panel de consulta de la biblioteca', () => {
  it('abre el historial directo y usa los indicadores como filtros de inventario', () => {
    cy.viewport(1200, 850);
    cy.visit('/#/catalogo');
    cy.get('aside a[aria-label="Ver historial de Inés Campos"]').click();
    cy.contains('h2','Inés Campos').should('be.visible');
    cy.contains('h3','Orgullo y prejuicio').should('be.visible');
    cy.contains('a','Catálogo').click();
    cy.get('button[aria-label="Ver libros con ejemplares en préstamo"]').click();
    cy.get('article').should('have.length',4);
    cy.contains('Con préstamos activos').should('be.visible');
    cy.get('button[aria-label="Ver libros con ejemplares disponibles"]').click();
    cy.get('article').should('have.length',9);
    cy.get('input[type=checkbox]').should('be.checked');
    cy.get('button[aria-label="Ver todos los títulos"]').click();
    cy.get('article').should('have.length',10);
    cy.get('input[type=checkbox]').should('not.be.checked');
    cy.viewport(320,740);
    cy.document().its('documentElement.scrollWidth').should('be.lte',320);
  });
});
