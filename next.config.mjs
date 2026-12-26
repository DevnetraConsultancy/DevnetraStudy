import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE } from './lib/base.js';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: BASE,
  images: { unoptimized: true },
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
};

export default nextConfig;
