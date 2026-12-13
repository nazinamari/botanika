import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getNextSearch, INITIAL_SEARCH, searchKey } from './search.js';

test('a different search starts with attempt 0', () => {
  const current = { text: 'lavender', color: '', category: '', attempt: 2 };
  const next = getNextSearch(current, { text: '', color: 'pink', category: '' }, 'success');
  assert.deepEqual(next, { text: '', color: 'pink', category: '', attempt: 0 });
});

test('the same search after an error increases attempt', () => {
  const current = { ...INITIAL_SEARCH, text: 'lavender' };
  const next = getNextSearch(current, { text: 'lavender', color: '', category: '' }, 'error');
  assert.deepEqual(next, { ...current, attempt: 1 });
});

test('the same search after success or while loading keeps the state', () => {
  const current = { ...INITIAL_SEARCH, text: 'lavender' };
  const same = { text: 'lavender', color: '', category: '' };
  assert.equal(getNextSearch(current, same, 'success'), current);
  assert.equal(getNextSearch(current, same, 'loading'), current);
});

test('the same search after an invalid-search response is not retried', () => {
  const current = { ...INITIAL_SEARCH, text: 'lavender' };
  const same = { text: 'lavender', color: '', category: '' };
  assert.equal(getNextSearch(current, same, 'invalid'), current);
});

test('text that differs only in spaces and case is the same search', () => {
  assert.equal(
    searchKey({ text: 'Lavender ', color: '', category: '' }),
    searchKey({ text: 'lavender', color: '', category: '' }),
  );
});
