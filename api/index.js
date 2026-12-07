// @ts-check
/**
 * Vercel Function entry: serves the mock API under /api/*.
 * vercel.json rewrites `/api/:path*` here and passes the original path as `__path`,
 * so we rebuild the URL before handing the request to the Express app.
 */
const { createApp } = require('../server/app');

const app = createApp({ delayMs: 150, logger: false });

/**
 * @param {import('http').IncomingMessage} req
 * @param {import('http').ServerResponse} res
 */
module.exports = (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const forwardedPath = url.searchParams.get('__path');
  if (forwardedPath !== null) {
    url.searchParams.delete('__path');
    const query = url.searchParams.toString();
    req.url = `/api/${forwardedPath}${query ? `?${query}` : ''}`;
  }
  return app(req, res);
};
