import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const page = (path) => fileURLToPath(new URL(path, import.meta.url));
export default defineConfig({
  base: '/',
  build: { rollupOptions: { input: {
    home: page('./index.html'),
    services: page('./services/index.html'),
    about: page('./about/index.html'),
    industries: page('./who-we-serve/index.html'),
    contact: page('./contact/index.html'),
    notFound: page('./404.html'),
  } } },
});
