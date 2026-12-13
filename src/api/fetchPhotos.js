export async function fetchPhotos({ signal } = {}) {
  const response = await fetch('/api/photos', { signal });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const data = await response.json();
  if (!Array.isArray(data?.photos)) {
    throw new Error('Unexpected response shape: no photos array');
  }
  return data.photos;
}
