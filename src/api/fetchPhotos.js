// Sends only non-empty search params; the server builds the Unsplash query.
export function buildPhotosUrl({ text, color, category } = {}) {
  const params = new URLSearchParams();
  const trimmedText = text?.trim();
  if (trimmedText) params.set('text', trimmedText);
  if (color) params.set('color', color);
  if (category) params.set('category', category);
  const queryString = params.toString();
  return queryString ? `/api/photos?${queryString}` : '/api/photos';
}

export async function fetchPhotos({ text, color, category, signal } = {}) {
  const response = await fetch(buildPhotosUrl({ text, color, category }), { signal });
  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const data = await response.json();
  if (!Array.isArray(data?.photos)) {
    throw new Error('Unexpected response shape: no photos array');
  }
  return data.photos;
}
