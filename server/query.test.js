import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildQuery, normalizeText } from './query.js';

function queryOf(params) {
  const result = buildQuery(params);
  assert.equal(result.ok, true, result.error);
  return result.query;
}

test('builds the queries from the plan examples', () => {
  assert.equal(queryOf({}), 'botanical plants');
  assert.equal(queryOf({ color: 'pink', category: 'flowers' }), 'pink flowers');
  assert.equal(queryOf({ color: 'pink', category: 'flowers', text: 'Peony' }), 'pink peony flowers');
  assert.equal(queryOf({ text: '  Lavender ' }), 'lavender');
  assert.equal(queryOf({ color: 'pink' }), 'pink plants');
  assert.equal(queryOf({ color: 'pink', text: 'lavender' }), 'pink lavender');
  assert.equal(queryOf({ category: 'herbs' }), 'herbs');
  assert.equal(queryOf({ color: 'pink', category: 'flowers', text: 'pink' }), 'pink flowers');
});

test('adds "plants" when only the color is left after removing duplicates', () => {
  assert.equal(queryOf({ color: 'pink', text: 'pink' }), 'pink plants');
  assert.equal(queryOf({ color: 'pink', text: 'Pink ' }), 'pink plants');
  assert.equal(queryOf({ color: 'pink', text: 'pink pink' }), 'pink plants');
});

test('does not add "plants" to text without a color', () => {
  assert.equal(queryOf({ text: 'pink' }), 'pink');
});

test('removes repeated words', () => {
  assert.equal(queryOf({ text: 'herbs herbs', category: 'herbs' }), 'herbs');
  assert.equal(queryOf({ color: 'green', text: 'green fern' }), 'green fern');
});

test('normalizes spaces, case and Unicode form', () => {
  assert.equal(normalizeText('  Snake \t  Plant\n'), 'snake plant');
  assert.equal(normalizeText(undefined), '');
  assert.equal(normalizeText('Café'), 'café');
  assert.equal(queryOf({ color: ' PINK ', category: 'Flowers' }), 'pink flowers');
});

test('empty strings mean no filter', () => {
  assert.equal(queryOf({ text: '', color: '', category: '' }), 'botanical plants');
  assert.equal(queryOf({ text: '   ' }), 'botanical plants');
});

test('accepts hyphens, apostrophes and digits', () => {
  assert.equal(queryOf({ text: "baby's-breath 2" }), "baby's-breath 2");
});

test('rejects text over 80 characters', () => {
  assert.equal(buildQuery({ text: 'a'.repeat(80) }).ok, true);
  assert.equal(buildQuery({ text: 'a'.repeat(81) }).ok, false);
});

test('rejects forbidden characters', () => {
  for (const text of ['<b>', 'rose & tulip', 'a/b']) {
    assert.equal(buildQuery({ text }).ok, false, text);
  }
});

test('rejects unknown color and category', () => {
  assert.equal(buildQuery({ color: 'red' }).ok, false);
  assert.equal(buildQuery({ category: 'trees' }).ok, false);
});
