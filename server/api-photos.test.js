import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GET } from '../api/photos.js';

test('GET returns the shared 500 JSON body when the key is missing', async (t) => {
  t.mock.method(console, 'error', () => {});
  const saved = process.env.UNSPLASH_ACCESS_KEY;
  delete process.env.UNSPLASH_ACCESS_KEY;
  try {
    const response = await GET();
    assert.equal(response.status, 500);
    assert.match(response.headers.get('content-type'), /^application\/json/);
    assert.deepEqual(await response.json(), { error: 'The server is not configured.' });
  } finally {
    if (saved !== undefined) process.env.UNSPLASH_ACCESS_KEY = saved;
  }
});
