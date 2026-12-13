import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GET } from '../api/photos.js';

test('GET returns the shared 500 JSON body when the key is missing', async (t) => {
  t.mock.method(console, 'error', () => {});
  const saved = process.env.UNSPLASH_ACCESS_KEY;
  delete process.env.UNSPLASH_ACCESS_KEY;
  try {
    const response = await GET(new Request('https://example.test/api/photos'));
    assert.equal(response.status, 500);
    assert.match(response.headers.get('content-type'), /^application\/json/);
    assert.deepEqual(await response.json(), { error: 'The server is not configured.' });
  } finally {
    if (saved !== undefined) process.env.UNSPLASH_ACCESS_KEY = saved;
  }
});

test('GET returns 400 JSON for an unknown color', async () => {
  const response = await GET(new Request('https://example.test/api/photos?color=red'));
  assert.equal(response.status, 400);
  assert.match(response.headers.get('content-type'), /^application\/json/);
  assert.deepEqual(await response.json(), { error: 'Invalid search parameters.' });
});
