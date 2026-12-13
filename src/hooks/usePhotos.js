import { useEffect, useState } from 'react';
import { fetchPhotos } from '../api/fetchPhotos.js';

export function usePhotos() {
  const [state, setState] = useState({ status: 'loading', photos: [], error: null });

  useEffect(() => {
    const controller = new AbortController();

    fetchPhotos({ signal: controller.signal })
      .then((photos) => {
        setState({ status: 'success', photos, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', photos: [], error });
      });

    return () => controller.abort();
  }, []);

  return state;
}
