// On devnetra.in the site build runs this to get the whole app.
// On Cloudflare Pages (the old address, devnetra-study.pages.dev) it builds one page that forwards to devnetra.in/sentinel.
import { execSync } from 'node:child_process';
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';

if (process.env.CF_PAGES) {
  rmSync('out', { recursive: true, force: true });
  mkdirSync('out');
  mkdirSync('out/geography');
  // With no 404.html, Pages answers every other path with index.html. The old pages are written out so no saved copy of them is served.
  for (const f of ['index', 'math', 'polity', 'reasoning', 'static-gk', 'geography/index']) copyFileSync('scripts/moved.html', `out/${f}.html`);
} else {
  await import('./math-index.mjs');
  execSync('next build', { stdio: 'inherit' });
  await import('./geography.mjs');
}
