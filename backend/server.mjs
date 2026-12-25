import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const healthHandler = require('./api/health.js');
const updateHandler = require('./api/update.js');
const releasesHandler = require('./api/releases.js');
const downloadHandler = require('./api/download.js');

const port = Number(process.env.PORT || 8787);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${port}`);
  req.query = Object.fromEntries(url.searchParams.entries());

  try {
    if (url.pathname === '/' || url.pathname === '/api/health') {
      return await healthHandler(req, res);
    }
    if (url.pathname === '/update' || url.pathname === '/api/update') {
      return await updateHandler(req, res);
    }
    if (url.pathname === '/releases' || url.pathname === '/api/releases') {
      return await releasesHandler(req, res);
    }
    if (url.pathname === '/api/download' || url.pathname.startsWith('/download/')) {
      if (url.pathname.startsWith('/download/')) {
        req.query.platform = url.pathname.split('/')[2] || req.query.platform;
      }
      return await downloadHandler(req, res);
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'Not found' }));
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: err?.message || 'Server error' }));
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Clan1 Update Backend running on http://localhost:${port}`);
});
