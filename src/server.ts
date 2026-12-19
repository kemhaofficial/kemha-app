import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

const SITE_URL = (process.env['SITE_URL'] || 'https://kemha.in').replace(/\/+$/, '');
const API_URL = (process.env['API_URL'] || 'http://localhost:3000/api/v1').replace(/\/+$/, '');

/**
 * Dynamic sitemap: core indexable routes plus live product pages from the API.
 * Falls back to core routes if the API is unreachable.
 */
app.get('/sitemap.xml', async (_req, res) => {
  const paths = ['/', '/products', '/about', '/contact'];

  try {
    const response = await fetch(`${API_URL}/products?page=1&pageSize=100`);
    if (response.ok) {
      const data = (await response.json()) as { products?: { id?: string; isActive?: boolean }[] };
      for (const product of data.products ?? []) {
        if (product?.id && product.isActive !== false) {
          paths.push(`/products/${product.id}`);
        }
      }
    }
  } catch {
    // API unreachable — sitemap still serves core routes
  }

  const urls = paths.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n');
  res
    .status(200)
    .set('Content-Type', 'application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
    );
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
