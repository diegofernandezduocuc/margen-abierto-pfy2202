module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/tests/**/*.test.{js,jsx}'],
  setupFilesAfterEnv: ['<rootDir>/tests/configuracion.js'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/main.jsx', '!src/mocks/browser.js'],
  coverageDirectory: 'cobertura/unitarias',
  coverageReporters: ['text', 'json-summary', 'lcov'],
  coverageThreshold: { global: { statements: 91, branches: 91, functions: 91, lines: 91 } },
};
