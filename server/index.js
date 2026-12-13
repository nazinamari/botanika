import { createServer } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { getPhotosResponse } from './unsplash.js';

const PORT = Number(process.env.PORT) || 3001;
// Local only: other machines on the network cannot reach the API or spend the Unsplash quota.
const HOST = '127.0.0.1';

const isDev = process.env.NODE_ENV !== 'production';
const devDelayMs = isDev ? Number(process.env.API_DELAY_MS) || 0 : 0;
const devForceError = isDev && process.env.API_FORCE_ERROR === '1';

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function handlePhotos(res, params) {
  if (devDelayMs > 0) {
    await delay(devDelayMs);
  }

  if (devForceError) {
    sendJson(res, 502, { error: 'Forced error (API_FORCE_ERROR=1).' });
    return;
  }

  const { status, body } = await getPhotosResponse({
    accessKey: process.env.UNSPLASH_ACCESS_KEY,
    params,
  });
  sendJson(res, status, body);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/api/photos') {
    try {
      await handlePhotos(res, url.searchParams);
    } catch (error) {
      console.error('Unexpected error:', error);
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Unexpected server error.' });
      }
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found.' });
});

server.listen(PORT, HOST, () => {
  console.log(`API server on http://${HOST}:${PORT}`);
  if (devDelayMs > 0) console.log(`Dev: API_DELAY_MS=${devDelayMs}`);
  if (devForceError) console.log('Dev: API_FORCE_ERROR=1');
});
