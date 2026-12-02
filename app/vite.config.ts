import { defineConfig } from 'vite'

// Two pages: participant view (index.html) and wizard panel (wizard.html).
export default defineConfig({
  build: { rollupOptions: { input: { main: 'index.html', wizard: 'wizard.html' } } },
})
