// @ts-check
/**
 * Mock REST API built on json-server 0.17 (Express under the hood).
 *
 * The same app runs locally (`npm run start:api`) and as a Vercel Function (`api/index.js`).
 * Data lives in memory (a deep clone of seed.json), so every cold start begins from the seed.
 *
 * On top of json-server's generated routes (filters, `q`, `_sort/_order`, `_page/_limit`)
 * it adds the behaviour a real backend would have:
 *  - `Authorization: Bearer mock-<role>` is required (401 otherwise);
 *  - the `viewer` role is read-only (403 on writes);
 *  - `X-Mock-Fail: 1` makes any write fail with 503 (used to demo optimistic rollback);
 *  - `GET /policies/check-unique?policyNo=&excludeId=` backs the async form validator;
 *  - duplicate policy numbers are rejected with 409.
 */
const path = require('node:path');
const jsonServer = require('json-server');
const seed = require('./seed.json');

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * @param {{ delayMs?: number; logger?: boolean }} [options]
 */
function createApp(options = {}) {
  const delayMs = options.delayMs ?? Number(process.env['MOCK_DELAY_MS'] ?? 350);
  const db = structuredClone(seed);
  const router = jsonServer.router(db);
  const api = jsonServer.create();

  api.use(
    jsonServer.defaults({
      logger: options.logger ?? true,
      // json-server serves ./public by default; point it to a folder that does not exist.
      static: path.join(__dirname, '.no-static'),
    }),
  );
  api.use(jsonServer.bodyParser);

  api.use((req, res, next) => {
    if (req.method === 'OPTIONS') return next();
    const auth = req.header('authorization') ?? '';
    const match = /^Bearer mock-(underwriter|viewer)$/.exec(auth);
    if (!match) {
      return res.status(401).json({ message: 'Missing or invalid authorization token.' });
    }
    res.locals['role'] = match[1];
    return next();
  });

  api.use((_req, _res, next) => {
    if (delayMs > 0) setTimeout(next, delayMs);
    else next();
  });

  api.use((req, res, next) => {
    if (!WRITE_METHODS.has(req.method)) return next();
    if (res.locals['role'] !== 'underwriter') {
      return res.status(403).json({ message: 'Your role is read-only.' });
    }
    if (req.header('x-mock-fail') === '1') {
      return res.status(503).json({ message: 'Simulated failure (X-Mock-Fail header).' });
    }
    return next();
  });

  api.get('/policies/check-unique', (req, res) => {
    const policyNo = String(req.query['policyNo'] ?? '')
      .trim()
      .toUpperCase();
    const excludeId = Number(req.query['excludeId'] ?? NaN);
    const taken = router.db
      .get('policies')
      .some((p) => p.policyNo.toUpperCase() === policyNo && p.id !== excludeId)
      .value();
    res.json({ policyNo, unique: !taken });
  });

  /** @type {import('express').RequestHandler} */
  const rejectDuplicatePolicyNo = (req, res, next) => {
    if (!req.body?.policyNo) return next();
    const id = Number(req.params['id'] ?? NaN);
    const policyNo = String(req.body.policyNo).trim().toUpperCase();
    const taken = router.db
      .get('policies')
      .some((p) => p.policyNo.toUpperCase() === policyNo && p.id !== id)
      .value();
    if (taken) {
      return res.status(409).json({ message: `Policy number ${policyNo} already exists.` });
    }
    return next();
  };
  api.post('/policies', rejectDuplicatePolicyNo);
  api.put('/policies/:id', rejectDuplicatePolicyNo);
  api.patch('/policies/:id', rejectDuplicatePolicyNo);

  api.use(router);

  const app = jsonServer.create();
  app.use('/api', api);
  return app;
}

module.exports = { createApp };
