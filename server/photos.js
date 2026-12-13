function isNonEmptyString(value) {
  return typeof value === 'string' && value.length > 0;
}

// A card needs both image URLs, a photographer name, and both credit links.
// Description texts are optional: the frontend falls back to a neutral caption.
function isUsable(result) {
  return (
    isNonEmptyString(result?.id) &&
    isNonEmptyString(result.urls?.small) &&
    isNonEmptyString(result.urls?.regular) &&
    isNonEmptyString(result.links?.html) &&
    isNonEmptyString(result.user?.name) &&
    isNonEmptyString(result.user?.links?.html)
  );
}

function toPhoto(result) {
  return {
    id: result.id,
    description: result.description ?? null,
    altDescription: result.alt_description ?? null,
    width: result.width,
    height: result.height,
    color: result.color ?? null,
    urls: {
      small: result.urls.small,
      regular: result.urls.regular,
    },
    photographer: {
      name: result.user.name,
      profileUrl: result.user.links.html,
    },
    photoUrl: result.links.html,
  };
}

// Turns an Unsplash search response into the reduced photo list.
// Unusable results are skipped. Throws if the shape is wrong or no result is usable.
export function normalizeResults(data) {
  if (!Array.isArray(data?.results)) {
    throw new Error('Unsplash response has no results array');
  }
  const usable = data.results.filter(isUsable);
  if (data.results.length > 0 && usable.length === 0) {
    throw new Error(`No usable photos in ${data.results.length} results`);
  }
  return { photos: usable.map(toPhoto), skipped: data.results.length - usable.length };
}
