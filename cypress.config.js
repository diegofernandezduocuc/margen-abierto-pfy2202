import { defineConfig } from 'cypress';
import coverage from '@cypress/code-coverage/task.js';

export default defineConfig({
  video: false,
  e2e: {
    baseUrl: 'http://127.0.0.1:4173',
    setupNodeEvents(on, config) {
      coverage(on, config);
      return config;
    },
  },
});
