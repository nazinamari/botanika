import { normalizeResults } from './photos.js';
import { buildQuery } from './query.js';

const PER_PAGE = 12;
const UNSPLASH_SEARCH_URL = 'https://api.unsplash.com/search/photos';

// Shared by the local server (server/index.js) and the Vercel Function (api/photos.js),
// so both return the same status and JSON body.
// Returns { status, body }; never throws for Unsplash or network errors.
// `params` (URLSearchParams) may hold `text`, `color` and `category`. The query is built
// from them by buildQuery (whitelisted colors and categories, checked text);
// any other param, including a raw `query`, is ignored.
export async function getPhotosResponse({ accessKey, params, fetchImpl = fetch }) {
  const built = buildQuery({
    text: params?.get('text'),
    color: params?.get('color'),
    category: params?.get('category'),
  });
  if (!built.ok) {
    return { status: 400, body: { error: 'Invalid search parameters.' } };
  }
  const query = built.query;

  if (!accessKey) {
    console.error('UNSPLASH_ACCESS_KEY is not set.');
    return { status: 500, body: { error: 'The server is not configured.' } };
  }

  const searchUrl = new URL(UNSPLASH_SEARCH_URL);
  searchUrl.searchParams.set('query', query);
  searchUrl.searchParams.set('per_page', String(PER_PAGE));

  let response;
  try {
    response = await fetchImpl(searchUrl, {
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        'Accept-Version': 'v1',
      },
    });
  } catch (error) {
    console.error('Unsplash request failed:', error.message);
    return { status: 502, body: { error: 'Could not reach the photo service.' } };
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    console.error('Unsplash responded with', response.status, body?.errors ?? '');
    return { status: 502, body: { error: 'The photo service returned an error.' } };
  }

  try {
    const data = await response.json();
    const normalized = normalizeResults(data);
    if (normalized.skipped > 0) {
      console.warn(`Skipped ${normalized.skipped} unusable Unsplash result(s).`);
    }
    return { status: 200, body: { photos: normalized.photos, query } };
  } catch (error) {
    console.error('Unusable Unsplash response:', error.message);
    return { status: 502, body: { error: 'The photo service returned unusable data.' } };
  }
}
