import { useCallback, useEffect, useState } from 'react';
import { ApiError, ShowDetail, ShowQuery, ShowSummary } from '@/types';
import { getShows, getShowById } from '@/services';

interface UseShowsReturn {
  shows: ShowSummary[];
  loading: boolean;
  error: string | null;
}

/**
 * Show summaries for a query. Callers should build the query with useMemo so
 * its identity only changes when the filters change; the hook refetches then.
 */
export const useShows = (query: ShowQuery | null): UseShowsReturn => {
  const [shows, setShows] = useState<ShowSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { movieId, city, date, language } = query ?? {};
  const load = useCallback(async (): Promise<void> => {
    if (movieId === undefined || city === undefined || date === undefined) return;
    setLoading(true);
    setError(null);
    try {
      setShows(await getShows({ movieId, city, date, language }));
    } catch (err) {
      setError((err as ApiError).message);
      setShows([]);
    } finally {
      setLoading(false);
    }
  }, [movieId, city, date, language]);

  useEffect(() => {
    // Fetch-on-filter-change intentionally flips the loading flag
    // synchronously before the request starts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { shows, loading, error };
};

interface UseShowDetailReturn {
  show: ShowDetail | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export const useShowDetail = (id: number | null): UseShowDetailReturn => {
  const [show, setShow] = useState<ShowDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (id === null) return;
    let cancelled = false;
    // Same fetch-on-mount intent as the list hook above.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);
    getShowById(id)
      .then((detail) => {
        if (!cancelled) setShow(detail);
      })
      .catch((err: ApiError) => {
        if (!cancelled) {
          setError(err.message);
          setShow(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { show, loading, error, retry };
};
