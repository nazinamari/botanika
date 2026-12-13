export const NEUTRAL_CAPTION = 'Botanical photo';

// Common plant names. Each entry: the display name, then irregular plural forms.
// Matching ignores case; the display name keeps its letter case (e.g. "ZZ plant").
// Regular plurals (+s, +es) are matched automatically.
// Generic words (plant, flower, leaf, tree) and ambiguous words (palm, olive) are left out on purpose.
const PLANT_NAMES = [
  ['snake plant'],
  ['spider plant'],
  ['rubber plant'],
  ['ZZ plant'],
  ['fiddle leaf fig'],
  ['aloe vera'],
  ['cherry blossom'],
  ['monstera'],
  ['fern'],
  ['rose'],
  ['tulip'],
  ['sunflower'],
  ['succulent'],
  ['cactus', 'cacti'],
  ['lavender'],
  ['orchid'],
  ['aloe'],
  ['daisy', 'daisies'],
  ['lily', 'lilies'],
  ['peony', 'peonies'],
  ['hydrangea'],
  ['magnolia'],
  ['dandelion'],
  ['poppy', 'poppies'],
  ['daffodil'],
  ['chrysanthemum'],
  ['hibiscus'],
  ['lotus'],
  ['eucalyptus'],
  ['bamboo'],
  ['ivy', 'ivies'],
  ['pothos'],
  ['ficus'],
  ['philodendron'],
  ['calathea'],
  ['begonia'],
  ['geranium'],
  ['marigold'],
  ['lilac'],
  ['jasmine'],
  ['iris'],
  ['carnation'],
  ['bonsai'],
];

function toPattern(forms) {
  const [name, ...irregular] = forms;
  const base = name.replace(/ /g, '\\s+');
  const alternatives = [`${base}(?:s|es)?`, ...irregular.map((form) => form.replace(/ /g, '\\s+'))];
  // Not \b: a hyphen counts as a word boundary there, so "rose-gold" would match "rose".
  // The name must not touch a letter, digit or hyphen on either side.
  return new RegExp(`(?<![-\\p{L}\\p{N}])(?:${alternatives.join('|')})(?![-\\p{L}\\p{N}])`, 'giu');
}

// Multi-word names first, so that "snake plant" is found before any shorter name inside it.
const MATCHERS = [...PLANT_NAMES]
  .sort((a, b) => b[0].split(' ').length - a[0].split(' ').length || b[0].length - a[0].length)
  .map((forms) => ({ name: forms[0], pattern: toPattern(forms) }));

function titleCase(text) {
  return text.replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
}

export function sentenceCase(text) {
  const trimmed = text.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function findPlantNames(text) {
  if (!text) return [];
  let rest = text;
  const found = new Set();
  for (const { name, pattern } of MATCHERS) {
    pattern.lastIndex = 0;
    if (pattern.test(rest)) {
      found.add(name);
      pattern.lastIndex = 0;
      // Mask the match so its words are not counted again by a shorter name.
      rest = rest.replace(pattern, (match) => ' '.repeat(match.length));
    }
  }
  return [...found];
}

// Returns { text, kind }, where kind is 'name', 'description' or 'neutral'.
export function getCaption(photo) {
  const description = photo.description?.trim() || '';
  const altDescription = photo.altDescription?.trim() || '';

  const names = new Set([...findPlantNames(description), ...findPlantNames(altDescription)]);
  if (names.size === 1) {
    return { text: titleCase([...names][0]), kind: 'name' };
  }

  if (description) return { text: sentenceCase(description), kind: 'description' };
  if (altDescription) return { text: sentenceCase(altDescription), kind: 'description' };
  return { text: NEUTRAL_CAPTION, kind: 'neutral' };
}
