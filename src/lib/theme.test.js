import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseTheme, readStoredTheme, saveTheme, THEME_STORAGE_KEY } from './theme.js';

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
  };
}

const throwingStorage = {
  getItem() {
    throw new Error('blocked');
  },
  setItem() {
    throw new Error('blocked');
  },
};

test('parseTheme returns dark only for "dark"', () => {
  assert.equal(parseTheme('dark'), 'dark');
  assert.equal(parseTheme('light'), 'light');
  assert.equal(parseTheme(null), 'light');
  assert.equal(parseTheme(undefined), 'light');
  assert.equal(parseTheme('Dark'), 'light');
  assert.equal(parseTheme('blue'), 'light');
});

test('readStoredTheme reads the saved theme', () => {
  assert.equal(readStoredTheme(memoryStorage({ [THEME_STORAGE_KEY]: 'dark' })), 'dark');
  assert.equal(readStoredTheme(memoryStorage({ [THEME_STORAGE_KEY]: 'light' })), 'light');
});

test('readStoredTheme defaults to light without a saved choice', () => {
  assert.equal(readStoredTheme(memoryStorage()), 'light');
  assert.equal(readStoredTheme(undefined), 'light');
});

test('readStoredTheme defaults to light when storage throws', () => {
  assert.equal(readStoredTheme(throwingStorage), 'light');
});

test('saveTheme writes the theme under the storage key', () => {
  const storage = memoryStorage();
  saveTheme(storage, 'dark');
  assert.equal(storage.data[THEME_STORAGE_KEY], 'dark');
  saveTheme(storage, 'light');
  assert.equal(storage.data[THEME_STORAGE_KEY], 'light');
});

test('saveTheme does not throw when storage throws', () => {
  assert.doesNotThrow(() => saveTheme(throwingStorage, 'dark'));
});
