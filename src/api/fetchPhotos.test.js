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

test('requests /api/photos without params by default', async () => {
  let requested;
  globalThis.fetch = async (url) => {
    requested = url;
    return new Response(JSON.stringify({ photos: [] }), { status: 200 });
  };
  await fetchPhotos();
  assert.equal(requested, '/api/photos');
});

test('sends only non-empty params, with trimmed text', async () => {
  let requested;
  globalThis.fetch = async (url) => {
    requested = url;
    return new Response(JSON.stringify({ photos: [] }), { status: 200 });
  };
  await fetchPhotos({ text: '  ', color: 'pink', category: 'flowers' });
  assert.equal(requested, '/api/photos?color=pink&category=flowers');

  await fetchPhotos({ text: ' peony ', color: '', category: '' });
  assert.equal(requested, '/api/photos?text=peony');
});

test('throws on a non-OK status', async () => {
  stubFetch(502, { error: 'x' });
  await assert.rejects(fetchPhotos(), { message: /status 502/, status: 502 });
});

test('the error for a 400 carries the status', async () => {
  stubFetch(400, { error: 'Invalid search parameters.' });
  await assert.rejects(fetchPhotos(), { status: 400 });
});
