import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchPhotos } from './fetchPhotos.js';

const realFetch = globalThis.fetch;

function stubFetch(status, body) {
  globalThis.fetch = async () => new Response(JSON.stringify(body), { status });
}

afterEach(() => {
  globalThis.fetch = realFetch;
});

test('returns the photos array from a valid response', async () => {
  stubFetch(200, { photos: [{ id: 'a' }] });
  assert.deepEqual(await fetchPhotos(), [{ id: 'a' }]);
});

test('throws when a 200 response has no photos array', async () => {
  stubFetch(200, {});
  await assert.rejects(fetchPhotos(), /Unexpected response shape/);
});

test('throws when photos is not an array', async () => {
  stubFetch(200, { photos: 'nope' });
  await assert.rejects(fetchPhotos(), /Unexpected response shape/);
});

test('throws on a non-OK status', async () => {
  stubFetch(502, { error: 'x' });
  await assert.rejects(fetchPhotos(), /status 502/);
});
