import { useState } from 'react';
import { parseTheme, saveTheme } from '../lib/theme.js';

function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

// The inline script in index.html sets data-theme on <html> before the first paint,
// so the initial state is read from there. Nothing is saved until the user toggles.
export function useTheme() {
  const [theme, setTheme] = useState(() => parseTheme(document.documentElement.dataset.theme));

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    saveTheme(getStorage(), next);
    setTheme(next);
  };

  return { theme, toggleTheme };
}
