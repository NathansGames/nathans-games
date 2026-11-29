import { readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// The home page, plus every game folder in games/ that has an index.html, so a new game is
// built and published just by adding its folder.
const pages = { home: resolve(import.meta.dirname, 'index.html') };
for (const folder of readdirSync(resolve(import.meta.dirname, 'games'))) {
  const page = resolve(import.meta.dirname, 'games', folder, 'index.html');
  if (existsSync(page)) pages[folder] = page;
}

// './' makes every link relative, so the site works at nathansgames.github.io/nathans-games/.
export default defineConfig({
  base: './',
  build: { rollupOptions: { input: pages } },
});
