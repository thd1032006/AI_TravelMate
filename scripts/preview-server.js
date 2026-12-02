'use strict';
/**
 * scripts/preview-server.js
 * Lightweight HTTP server for the interactive Step 1 multi-source image picker.
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const OUT_DIR = path.join(__dirname, '..', 'storage', 'enrichment');
const PORT = parseInt(process.env.PREVIEW_PORT || '4173', 10) || 4173;

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'POST' && urlPath === '/api/save-selections') {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        fs.mkdirSync(OUT_DIR, { recursive: true });
        const selPath = path.join(OUT_DIR, 'step1-user-selections.json');
        fs.writeFileSync(selPath, JSON.stringify(body, null, 2), 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, path: selPath }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });
    return;
  }

  const fileName = urlPath === '/' ? 'step1-destinations-preview.html' : path.basename(urlPath);
  const fullPath = path.join(OUT_DIR, fileName);
  if (!fs.existsSync(fullPath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Preview file not found. Run scripts/enrich-destination-images.js --dry-run first.');
    return;
  }

  const ct = fileName.endsWith('.json')
    ? 'application/json; charset=utf-8'
    : 'text/html; charset=utf-8';
  res.writeHead(200, { 'Content-Type': ct });
  fs.createReadStream(fullPath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Preview server listening on http://127.0.0.1:${PORT}/step1-destinations-preview.html`);
});
