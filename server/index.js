import { createServer } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { normalizeResults } from './photos.js';

const PORT = Number(process.env.PORT) || 3001;
// Local only: other machines on the network cannot reach the API or spend the Unsplash quota.
const HOST = '127.0.0.1';
// Feature 1 uses a fixed query; clients cannot change it.
const QUERY = 'botanical plants';
const PER_PAGE = 12;
const UNSPLASH_SEARCH_URL = 'https://api.unsplash.com/search/photos';

const isDev = process.env.NODE_ENV !== 'production';
const devDelayMs = isDev ? Number(process.env.API_DELAY_MS) || 0 : 0;
const devForceError = isDev && process.env.API_FORCE_ERROR === '1';

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function handlePhotos(res) {
  if (devDelayMs > 0) {
    await delay(devDelayMs);
  }

  if (devForceError) {
    sendJson(res, 502, { error: 'Forced error (API_FORCE_ERROR=1).' });
    return;
  }

  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey) {
    console.error('UNSPLASH_ACCESS_KEY is not set.');
    sendJson(res, 500, { error: 'The server is not configured.' });
    return;
  }

  const searchUrl = new URL(UNSPLASH_SEARCH_URL);
  searchUrl.searchParams.set('query', QUERY);
  searchUrl.searchParams.set('per_page', String(PER_PAGE));

  let response;
  try {
    response = await fetch(searchUrl, {
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        'Accept-Version': 'v1',
      },
    });
  } catch (error) {
    console.error('Unsplash request failed:', error.message);
    sendJson(res, 502, { error: 'Could not reach the photo service.' });
    return;
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    console.error('Unsplash responded with', response.status, body?.errors ?? '');
    sendJson(res, 502, { error: 'The photo service returned an error.' });
    return;
  }

  let photos;
  try {
    const data = await response.json();
    const normalized = normalizeResults(data);
    if (normalized.skipped > 0) {
      console.warn(`Skipped ${normalized.skipped} unusable Unsplash result(s).`);
    }
    photos = normalized.photos;
  } catch (error) {
    console.error('Unusable Unsplash response:', error.message);
    sendJson(res, 502, { error: 'The photo service returned unusable data.' });
    return;
  }

  sendJson(res, 200, { photos });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/api/photos') {
    try {
      await handlePhotos(res);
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
