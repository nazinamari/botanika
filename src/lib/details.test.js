import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDetails } from './details.js';
import { NEUTRAL_CAPTION } from './caption.js';

test('a plant name title keeps the full description', () => {
  assert.deepEqual(getDetails({ description: 'A big monstera by the window', altDescription: null }), {
    title: 'Monstera',
    titleKind: 'name',
    description: 'A big monstera by the window',
  });
});

test('a description equal to the title is shown once', () => {
  const details = getDetails({ description: 'green leaves in the sun', altDescription: null });
  assert.equal(details.title, 'Green leaves in the sun');
  assert.equal(details.description, null);
});

test('only alt_description gives a plant name and the alt text', () => {
  assert.deepEqual(getDetails({ description: null, altDescription: 'green fern leaves' }), {
    title: 'Fern',
    titleKind: 'name',
    description: 'Green fern leaves',
  });
});

test('alt_description is shown when description repeats the title', () => {
  assert.deepEqual(
    getDetails({ description: 'Morning light', altDescription: 'close-up of green leaves with water drops' }),
    { title: 'Morning light', titleKind: 'description', description: 'Close-up of green leaves with water drops' },
  );
});

test('no description block when both texts repeat the title', () => {
  const details = getDetails({ description: 'Morning light', altDescription: 'morning light.' });
  assert.equal(details.description, null);
});

test('description is preferred over alt_description', () => {
  const details = getDetails({ description: 'Monstera at home', altDescription: 'a green monstera plant' });
  assert.equal(details.description, 'Monstera at home');
});

test('no texts give the neutral caption and no description', () => {
  assert.deepEqual(getDetails({ description: null, altDescription: null }), {
    title: NEUTRAL_CAPTION,
    titleKind: 'neutral',
    description: null,
  });
});

test('whitespace-only texts count as missing', () => {
  assert.deepEqual(getDetails({ description: '   ', altDescription: '\n' }), {
    title: NEUTRAL_CAPTION,
    titleKind: 'neutral',
    description: null,
  });
});

test('case, extra spaces and a final period do not make a different text', () => {
  const details = getDetails({ description: 'Green  leaves in the SUN.', altDescription: null });
  assert.equal(details.description, null);
});
