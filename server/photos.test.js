import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeResults } from './photos.js';

function result(overrides = {}) {
  return {
    id: 'id1',
    description: 'A fern',
    alt_description: 'green fern',
    width: 4000,
    height: 6000,
    color: '#0c2626',
    urls: { small: 'https://images.example/s', regular: 'https://images.example/r' },
    links: { html: 'https://unsplash.com/photos/id1' },
    user: { name: 'Jane Doe', links: { html: 'https://unsplash.com/@jane' } },
    ...overrides,
  };
}

test('maps a valid result to the reduced photo shape', () => {
  const { photos, skipped } = normalizeResults({ results: [result()] });
  assert.equal(skipped, 0);
  assert.deepEqual(photos, [
    {
      id: 'id1',
      description: 'A fern',
      altDescription: 'green fern',
      width: 4000,
      height: 6000,
      color: '#0c2626',
      urls: { small: 'https://images.example/s', regular: 'https://images.example/r' },
      photographer: { name: 'Jane Doe', profileUrl: 'https://unsplash.com/@jane' },
      photoUrl: 'https://unsplash.com/photos/id1',
    },
  ]);
});

test('one unusable result does not remove the other cards', () => {
  const broken = result({ id: 'id2', user: { name: 'No Links' } });
  const { photos, skipped } = normalizeResults({ results: [result(), broken, result({ id: 'id3' })] });
  assert.deepEqual(photos.map((p) => p.id), ['id1', 'id3']);
  assert.equal(skipped, 1);
});

test('a result missing only its description texts is kept, with null texts', () => {
  const { photos, skipped } = normalizeResults({
    results: [result({ description: null, alt_description: null })],
  });
  assert.equal(skipped, 0);
  assert.equal(photos[0].description, null);
  assert.equal(photos[0].altDescription, null);
});

test('results without image URLs are skipped', () => {
  const { photos, skipped } = normalizeResults({
    results: [result({ urls: { regular: 'https://images.example/r' } }), result({ id: 'ok' })],
  });
  assert.deepEqual(photos.map((p) => p.id), ['ok']);
  assert.equal(skipped, 1);
});

test('throws when every received result is unusable', () => {
  assert.throws(
    () => normalizeResults({ results: [result({ urls: null }), result({ user: null })] }),
    /No usable photos/,
  );
});

test('throws when results is not an array', () => {
  assert.throws(() => normalizeResults({}), /no results array/);
  assert.throws(() => normalizeResults(null), /no results array/);
});

test('an empty results array gives no photos and no error', () => {
  assert.deepEqual(normalizeResults({ results: [] }), { photos: [], skipped: 0 });
});
