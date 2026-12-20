const fichas = [
  ['don-quijote', 'Don Quijote de la Mancha', 'Miguel de Cervantes', 'Aventura', '9788420412146', 4, 'Un hidalgo decide vivir como caballero andante y sale en busca de aventuras con su vecino Sancho Panza.'],
  ['orgullo-y-prejuicio', 'Orgullo y prejuicio', 'Jane Austen', 'Novela', '9788491051329', 3, 'Elizabeth Bennet conoce a Darcy y descubre cuánto pueden equivocarse las primeras impresiones.'],
  ['mujercitas', 'Mujercitas', 'Louisa May Alcott', 'Novela', '9780147514011', 3, 'Cuatro hermanas crecen en una casa donde los problemas de dinero conviven con grandes proyectos y afectos.'],
  ['frankenstein', 'Frankenstein', 'Mary Shelley', 'Terror', '9780141439471', 3, 'Un estudiante logra dar vida a una criatura y luego debe afrontar las consecuencias de abandonarla.'],
  ['dracula', 'Drácula', 'Bram Stoker', 'Terror', '9780141439846', 2, 'Cartas y diarios reconstruyen la llegada de un conde transilvano a Inglaterra y los intentos por detenerlo.'],
  ['la-maquina-del-tiempo', 'La máquina del tiempo', 'H. G. Wells', 'Ciencia ficción', '9780141439976', 2, 'Un inventor viaja al futuro y encuentra dos pueblos cuya convivencia esconde una historia inquietante.'],
  ['la-isla-del-tesoro', 'La isla del tesoro', 'Robert Louis Stevenson', 'Aventura', '9780141321004', 2, 'Un mapa pone a Jim Hawkins rumbo a una isla junto a una tripulación de intenciones inciertas.'],
  ['el-jardin-secreto', 'El jardín secreto', 'Frances Hodgson Burnett', 'Novela', '9780141321066', 2, 'Mary llega a una casa que no conoce y encuentra un jardín cerrado que despierta su curiosidad.'],
  ['la-vuelta-de-tuerca', 'La vuelta de tuerca', 'Henry James', 'Terror', '9780141441351', 1, 'Una institutriz empieza a ver figuras extrañas en la finca donde cuida a dos niños.'],
  ['sub-terra', 'Sub terra', 'Baldomero Lillo', 'Cuentos', '9789563144062', 3, 'Relatos sobre el trabajo y la vida de las familias mineras en la zona del carbón en Chile.'],
];

export const libros = fichas.map(([id, titulo, autor, genero, isbn, cantidad, sinopsis]) => ({
  id, titulo, autor, genero, isbn, sinopsis,
  ejemplares: Array.from({ length: cantidad }, (_, i) => `${id}-${i + 1}`),
}));

export const usuarios = [
  { id: 'ines-campos', nombre: 'Inés Campos' },
  { id: 'matias-rojas', nombre: 'Matías Rojas' },
  { id: 'valeria-soto', nombre: 'Valeria Soto' },
  { id: 'tomas-fuentes', nombre: 'Tomás Fuentes' },
  { id: 'emilia-arias', nombre: 'Emilia Arias' },
];

export const prestamos = [
  ['p01', 'frankenstein-1', 'ines-campos', '2026-12-07', '2026-12-21', null],
  ['p02', 'frankenstein-2', 'matias-rojas', '2026-12-09', '2026-12-23', null],
  ['p03', 'dracula-1', 'valeria-soto', '2026-12-04', '2026-12-18', null],
  ['p04', 'dracula-2', 'tomas-fuentes', '2026-12-08', '2026-12-22', null],
  ['p05', 'orgullo-y-prejuicio-1', 'ines-campos', '2026-11-20', '2026-12-04', '2026-12-02'],
  ['p06', 'frankenstein-1', 'valeria-soto', '2026-11-18', '2026-12-02', '2026-11-29'],
  ['p07', 'sub-terra-2', 'matias-rojas', '2026-12-12', '2026-12-26', null],
  ['p08', 'la-isla-del-tesoro-1', 'tomas-fuentes', '2026-12-10', '2026-12-24', null],
].map(([id, ejemplarId, usuarioId, fechaPrestamo, fechaPrevista, fechaDevolucion]) => ({
  id, ejemplarId, usuarioId, fechaPrestamo, fechaPrevista, fechaDevolucion,
}));
