import { app, HttpRequest, HttpResponseInit } from '@azure/functions';
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SWAGGER_PATH = join(__dirname, '..', '..', 'public', 'swagger.json');

let cached: string | null = null;

app.http('swagger', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'swagger.json',
  handler: async (_req: HttpRequest): Promise<HttpResponseInit> => {
    if (!cached) cached = await readFile(SWAGGER_PATH, 'utf8');
    return {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
      body: cached,
    };
  },
});
