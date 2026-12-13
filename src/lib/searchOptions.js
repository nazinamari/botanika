// Ids must match COLORS and CATEGORIES in server/query.js (checked by searchOptions.test.js).

export const CATEGORY_OPTIONS = [
  { id: '', label: 'All' },
  { id: 'flowers', label: 'Flowers' },
  { id: 'herbs', label: 'Herbs' },
  { id: 'foliage', label: 'Foliage' },
];

const SWATCHES = {
  white: '#ffffff',
  yellow: '#e8c547',
  pink: '#e89ab5',
  purple: '#8b5fa8',
  burgundy: '#7a1f3d',
  green: '#4f8a4b',
};

const ANY_COLOR_SWATCH = `conic-gradient(${Object.values(SWATCHES).join(', ')}, ${SWATCHES.white})`;

export const COLOR_OPTIONS = [
  { id: '', label: 'Any color', swatch: ANY_COLOR_SWATCH },
  { id: 'white', label: 'White', swatch: SWATCHES.white },
  { id: 'yellow', label: 'Yellow', swatch: SWATCHES.yellow },
  { id: 'pink', label: 'Pink', swatch: SWATCHES.pink },
  { id: 'purple', label: 'Purple', swatch: SWATCHES.purple },
  { id: 'burgundy', label: 'Burgundy', swatch: SWATCHES.burgundy },
  { id: 'green', label: 'Green', swatch: SWATCHES.green },
];
