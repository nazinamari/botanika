// Builds the Unsplash search query from structured, whitelisted params.
// Clients never send a raw query: color and category come from fixed lists,
// and free text is normalized and checked here.

export const COLORS = ['white', 'yellow', 'pink', 'purple', 'burgundy', 'green'];
export const CATEGORIES = ['flowers', 'herbs', 'foliage'];
export const DEFAULT_QUERY = 'botanical plants';
export const MAX_TEXT_LENGTH = 80;

// Letters (any script, with combining marks), digits, spaces, hyphens and apostrophes.
const TEXT_PATTERN = /^[\p{L}\p{M}\p{N} '-]*$/u;
// Typographic apostrophes (smart punctuation on macOS/iOS) become a plain one.
const APOSTROPHES = /[‘’ʼ]/g;
// Any other character (punctuation, symbols) becomes a space.
const NOT_ALLOWED = /[^\p{L}\p{M}\p{N}\s'-]/gu;

// Lowercase before removing characters: toLowerCase can add a combining mark
// ("İ" → "i" + U+0307), which is allowed and must stay.
export function normalizeText(text) {
  return String(text ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(APOSTROPHES, "'")
    .replace(NOT_ALLOWED, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeOption(value) {
  return String(value ?? '').trim().toLowerCase();
}

// Returns { ok: true, query } or { ok: false, error }.
export function buildQuery({ text, color, category } = {}) {
  const normalizedText = normalizeText(text);
  if (normalizedText.length > MAX_TEXT_LENGTH) {
    return { ok: false, error: `Text is longer than ${MAX_TEXT_LENGTH} characters.` };
  }
  if (!TEXT_PATTERN.test(normalizedText)) {
    return { ok: false, error: 'Text contains characters that are not allowed.' };
  }

  const normalizedColor = normalizeOption(color);
  if (normalizedColor && !COLORS.includes(normalizedColor)) {
    return { ok: false, error: 'Unknown color.' };
  }

  const normalizedCategory = normalizeOption(category);
  if (normalizedCategory && !CATEGORIES.includes(normalizedCategory)) {
    return { ok: false, error: 'Unknown category.' };
  }

  const words = [normalizedColor, normalizedText, normalizedCategory]
    .filter(Boolean)
    .join(' ')
    .split(' ')
    .filter(Boolean);
  const unique = [...new Set(words)];

  if (unique.length === 0) {
    return { ok: true, query: DEFAULT_QUERY };
  }
  // A color alone (no text left after removing duplicates, no category) matches
  // many non-plant photos, so it gets the word "plants".
  if (unique.length === 1 && unique[0] === normalizedColor) {
    unique.push('plants');
  }
  return { ok: true, query: unique.join(' ') };
}
