import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { getPhotosResponse } from './unsplash.js';

const validResult = {
  id: 'id1',
  description: 'A fern',
  alt_description: 'green fern',
  width: 4000,
  height: 6000,
  color: '#0c2626',
  urls: { small: 'https://images.example/s', regular: 'https://images.example/r' },
  links: { html: 'https://unsplash.com/photos/id1' },
  user: { name: 'Jane Doe', links: { html: 'https://unsplash.com/@jane' } },
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function silenceConsole(t) {
  t.mock.method(console, 'error', () => {});
  t.mock.method(console, 'warn', () => {});
}

test('returns 500 without calling Unsplash when the key is missing', async (t) => {
  silenceConsole(t);
  const fetchImpl = mock.fn();
  const result = await getPhotosResponse({ accessKey: undefined, fetchImpl });
  assert.deepEqual(result, { status: 500, body: { error: 'The server is not configured.' } });
  assert.equal(fetchImpl.mock.callCount(), 0);
});

test('sends the default query and the key in the Authorization header', async () => {
  const fetchImpl = mock.fn(async () => jsonResponse({ results: [validResult] }));
  const result = await getPhotosResponse({ accessKey: 'test-key', fetchImpl });

  assert.equal(result.status, 200);
  assert.equal(result.body.photos.length, 1);
  assert.equal(result.body.photos[0].id, 'id1');

  const [url, init] = fetchImpl.mock.calls[0].arguments;
  assert.equal(url.origin + url.pathname, 'https://api.unsplash.com/search/photos');
  assert.equal(url.searchParams.get('query'), 'botanical plants');
  assert.equal(url.searchParams.get('per_page'), '12');
  assert.equal(init.headers.Authorization, 'Client-ID test-key');
});

test('builds the query from text, color and category and returns it in the body', async () => {
  const fetchImpl = mock.fn(async () => jsonResponse({ results: [validResult] }));
  const params = new URLSearchParams({ text: ' Peony ', color: 'pink', category: 'flowers' });
  const result = await getPhotosResponse({ accessKey: 'k', params, fetchImpl });

  assert.equal(result.status, 200);
  assert.equal(result.body.query, 'pink peony flowers');
  const [url] = fetchImpl.mock.calls[0].arguments;
  assert.equal(url.searchParams.get('query'), 'pink peony flowers');
});

test('ignores a raw query param', async () => {
  const fetchImpl = mock.fn(async () => jsonResponse({ results: [validResult] }));
  const params = new URLSearchParams({ query: 'anything at all' });
  const result = await getPhotosResponse({ accessKey: 'k', params, fetchImpl });

  assert.equal(result.body.query, 'botanical plants');
  const [url] = fetchImpl.mock.calls[0].arguments;
  assert.equal(url.searchParams.get('query'), 'botanical plants');
});

test('returns 400 for invalid params without calling Unsplash', async () => {
  const fetchImpl = mock.fn();
  for (const params of [
    new URLSearchParams({ color: 'red' }),
    new URLSearchParams({ category: 'trees' }),
    new URLSearchParams({ text: 'a'.repeat(81) }),
  ]) {
    const result = await getPhotosResponse({ accessKey: 'k', params, fetchImpl });
    assert.deepEqual(result, { status: 400, body: { error: 'Invalid search parameters.' } });
  }
  assert.equal(fetchImpl.mock.callCount(), 0);
});

test('returns 200 with an empty list when Unsplash finds nothing', async () => {
  const fetchImpl = async () => jsonResponse({ results: [] });
  const params = new URLSearchParams({ text: 'qzxwvplk' });
  const result = await getPhotosResponse({ accessKey: 'k', params, fetchImpl });
  assert.deepEqual(result, { status: 200, body: { photos: [], query: 'qzxwvplk' } });
});

test('returns 502 when the network request fails', async (t) => {
  silenceConsole(t);
  const fetchImpl = async () => {
    throw new Error('offline');
  };
  const result = await getPhotosResponse({ accessKey: 'k', fetchImpl });
  assert.deepEqual(result, { status: 502, body: { error: 'Could not reach the photo service.' } });
});

test('returns 502 when Unsplash responds with an error status', async (t) => {
  silenceConsole(t);
  const fetchImpl = async () => jsonResponse({ errors: ['Rate Limit Exceeded'] }, 403);
  const result = await getPhotosResponse({ accessKey: 'k', fetchImpl });
  assert.deepEqual(result, {
    status: 502,
    body: { error: 'The photo service returned an error.' },
  });
});

test('returns 502 when the Unsplash body has the wrong shape', async (t) => {
  silenceConsole(t);
  const fetchImpl = async () => jsonResponse({ nope: true });
  const result = await getPhotosResponse({ accessKey: 'k', fetchImpl });
  assert.deepEqual(result, {
    status: 502,
    body: { error: 'The photo service returned unusable data.' },
  });
});
