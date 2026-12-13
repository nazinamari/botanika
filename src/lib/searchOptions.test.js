import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, COLORS } from '../../server/query.js';
import { CATEGORY_OPTIONS, COLOR_OPTIONS } from './searchOptions.js';

test('UI color ids match the server whitelist', () => {
  assert.deepEqual(
    COLOR_OPTIONS.map((option) => option.id).filter(Boolean),
    COLORS,
  );
});

test('UI category ids match the server whitelist', () => {
  assert.deepEqual(
    CATEGORY_OPTIONS.map((option) => option.id).filter(Boolean),
    CATEGORIES,
  );
});
