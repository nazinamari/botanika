import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCaption, NEUTRAL_CAPTION } from './caption.js';

const name = (text) => ({ text, kind: 'name' });
const description = (text) => ({ text, kind: 'description' });

test('one plant name in the description gives the title-cased name', () => {
  assert.deepEqual(getCaption({ description: 'A big monstera by the window', altDescription: null }), name('Monstera'));
});

test('one plant name only in alt_description gives the name', () => {
  assert.deepEqual(getCaption({ description: null, altDescription: 'green fern leaves' }), name('Fern'));
});

test('a regular plural is matched', () => {
  assert.deepEqual(getCaption({ description: 'Red tulips in spring', altDescription: null }), name('Tulip'));
});

test('an irregular plural is matched', () => {
  assert.deepEqual(getCaption({ description: 'white lilies', altDescription: null }), name('Lily'));
});

test('a multi-word name counts as one name', () => {
  assert.deepEqual(getCaption({ description: 'snake plant in a pot', altDescription: null }), name('Snake Plant'));
});

test('a name keeps the letter case from the dictionary', () => {
  assert.deepEqual(getCaption({ description: 'A zz plant on a white table', altDescription: null }), name('ZZ Plant'));
});

test('Unsplash data with "zz plant" in alt_description gives "ZZ Plant"', () => {
  // Real data of the Pawel Czerwinski photo from the "botanical plants" search.
  assert.deepEqual(
    getCaption({
      description: 'I took the shot at home with Sigma 105 mm.',
      altDescription: 'zz plant stem against white background',
    }),
    name('ZZ Plant'),
  );
});

test('a multi-word name wins over a shorter name inside it', () => {
  assert.deepEqual(getCaption({ description: 'aloe vera on a shelf', altDescription: null }), name('Aloe Vera'));
});

test('the same name twice is still one name', () => {
  assert.deepEqual(
    getCaption({ description: 'A rose garden', altDescription: 'pink roses in bloom' }),
    name('Rose'),
  );
});

test('only whole words match: rosebud is not a rose', () => {
  assert.deepEqual(getCaption({ description: 'a rosebud', altDescription: null }), description('A rosebud'));
});

test('a name joined by a hyphen is not a plant name: rose-gold stays a description', () => {
  assert.deepEqual(
    getCaption({ description: 'Rose-gold vase with green leaves', altDescription: null }),
    description('Rose-gold vase with green leaves'),
  );
});

test('a hyphen after the name also blocks the match: lotus-position', () => {
  assert.deepEqual(
    getCaption({ description: 'Yoga in lotus-position', altDescription: null }),
    description('Yoga in lotus-position'),
  );
});

test('two different names in the description give the Unsplash description', () => {
  assert.deepEqual(
    getCaption({ description: 'roses and tulips in a vase', altDescription: 'flowers' }),
    description('Roses and tulips in a vase'),
  );
});

test('different names across description and alt_description give the Unsplash description', () => {
  assert.deepEqual(
    getCaption({ description: 'Morning light on a fern', altDescription: 'green cactus on table' }),
    description('Morning light on a fern'),
  );
});

test('two different names with no description fall back to alt_description', () => {
  assert.deepEqual(
    getCaption({ description: null, altDescription: 'orchid and lavender' }),
    description('Orchid and lavender'),
  );
});

test('no name: description is used', () => {
  assert.deepEqual(getCaption({ description: 'green leaves', altDescription: 'plant' }), description('Green leaves'));
});

test('no name and no description: alt_description is used', () => {
  assert.deepEqual(getCaption({ description: '  ', altDescription: 'green leaves' }), description('Green leaves'));
});

test('nothing usable: neutral caption', () => {
  assert.deepEqual(getCaption({ description: null, altDescription: null }), {
    text: NEUTRAL_CAPTION,
    kind: 'neutral',
  });
});
