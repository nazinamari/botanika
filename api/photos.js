import { getPhotosResponse } from '../server/unsplash.js';

// Vercel Function for GET /api/photos.
// UNSPLASH_ACCESS_KEY comes from the Vercel project's server-side environment variables.
export async function GET(request) {
  try {
    const { status, body } = await getPhotosResponse({
      accessKey: process.env.UNSPLASH_ACCESS_KEY,
      params: new URL(request.url).searchParams,
    });
    return Response.json(body, { status });
  } catch (error) {
    console.error('Unexpected error:', error);
    return Response.json({ error: 'Unexpected server error.' }, { status: 500 });
  }
}
