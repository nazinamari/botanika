import { useEffect, useState } from 'react';
import { fetchPhotos } from '../api/fetchPhotos.js';
import { searchKey } from '../lib/search.js';

// Loads photos for `search` = { text, color, category, attempt }.
// A new key or a new attempt starts a new request and aborts the previous one,
// so a late response for an old search never replaces the current results.
export function usePhotos(search) {
  const [state, setState] = useState({ status: 'loading', photos: [], error: null });
  const key = searchKey(search);
  const { attempt } = search;

  useEffect(() => {
    const [text, color, category] = JSON.parse(key);
    const controller = new AbortController();
    setState({ status: 'loading', photos: [], error: null });

    fetchPhotos({ text, color, category, signal: controller.signal })
      .then((photos) => {
        if (controller.signal.aborted) return;
        setState({ status: 'success', photos, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        // 400: the server rejected the search itself; retrying the same search cannot help.
        const status = error.status === 400 ? 'invalid' : 'error';
        setState({ status, photos: [], error });
      });

    return () => controller.abort();
  }, [key, attempt]);

  return state;
}
