// On devnetra.in the site build runs this to get the whole app.
// On Cloudflare Pages (the old address, devnetra-study.pages.dev) it builds one page that forwards to devnetra.in/sentinel.
import { execSync } from 'node:child_process';
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';

if (process.env.CF_PAGES) {
  rmSync('out', { recursive: true, force: true });
  mkdirSync('out');
  copyFileSync('scripts/moved.html', 'out/index.html'); // with no 404.html, Pages answers every path with this page
} else {
  execSync('next build', { stdio: 'inherit' });
}
