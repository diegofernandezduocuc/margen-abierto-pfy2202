import { readFileSync } from 'node:fs';

const ruta = new URL('../cobertura/e2e/coverage-summary.json', import.meta.url);
const metricas = ['statements', 'branches', 'functions', 'lines'];

try {
  const { total } = JSON.parse(readFileSync(ruta, 'utf8'));
  for (const nombre of metricas) {
    const porcentaje = total[nombre]?.pct;
    if (typeof porcentaje !== 'number' || porcentaje <= 50) {
      throw new Error(`Cobertura insuficiente en ${nombre}: ${porcentaje ?? 'sin medición'}.`);
    }
    console.log(`${nombre}: ${porcentaje}%`);
  }
} catch (error) {
  console.error(`No se pudo verificar la cobertura E2E: ${error.message}`);
  process.exitCode = 1;
}
