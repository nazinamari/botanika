// The same key and values are read by the inline script in index.html before the first paint.
export const THEME_STORAGE_KEY = 'botanika-theme';

export function parseTheme(value) {
  return value === 'dark' ? 'dark' : 'light';
}

// Storage can throw (blocked cookies, private mode): fall back to the light theme.
export function readStoredTheme(storage) {
  try {
    return parseTheme(storage?.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'light';
  }
}

export function saveTheme(storage, theme) {
  try {
    storage?.setItem(THEME_STORAGE_KEY, parseTheme(theme));
  } catch {
    // The theme still changes for this visit; it is only not remembered.
  }
}
