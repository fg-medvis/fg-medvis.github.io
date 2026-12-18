// Publishes every file in content/files/ at /files/ under the same path, e.g. content/files/award/x.pdf -> /files/award/x.pdf
import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { CONTENT } from '../../lib/schemas';

const DIR = path.join(CONTENT, 'files');

export const getStaticPaths = (() =>
  fs
    .readdirSync(DIR, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && !f.name.startsWith('.') && f.name !== 'desktop.ini')
    .map((f) => ({
      params: { file: path.relative(DIR, path.join(f.parentPath, f.name)).replace(/\\/g, '/') },
    }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => new Response(fs.readFileSync(path.join(DIR, params.file!)));
