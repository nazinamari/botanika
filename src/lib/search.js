export const INITIAL_SEARCH = { text: '', color: '', category: '', attempt: 0 };

// Same normalization as the server for text, so " Lavender" and "lavender" are one search.
function normalizeText(text) {
  return String(text ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function searchKey({ text, color, category }) {
  return JSON.stringify([normalizeText(text), color ?? '', category ?? '']);
}

// Decides the next search state when the visitor submits or changes a filter.
// - A different search starts a new request (attempt 0).
// - The same search after an error retries (attempt + 1 changes the effect deps).
// - The same search otherwise keeps the state, so no new request is sent.
export function getNextSearch(current, next, status) {
  if (searchKey(current) !== searchKey(next)) {
    return { text: next.text, color: next.color, category: next.category, attempt: 0 };
  }
  if (status === 'error') {
    return { ...current, attempt: current.attempt + 1 };
  }
  return current;
}
