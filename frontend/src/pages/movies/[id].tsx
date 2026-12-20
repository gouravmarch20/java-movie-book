import type { ReactElement } from 'react';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useShows } from '@/hooks';
import { getMovieById } from '@/services';
import { ApiError, MovieResponse, ShowSummary } from '@/types';
import { localDateKey, nextDates, rupeeFormat, showTime } from '@/lib/format';

function groupByTheatre(shows: ShowSummary[]): Array<[string, ShowSummary[]]> {
  const groups = new Map<string, ShowSummary[]>();
  for (const show of shows) {
    const list = groups.get(show.theatreName);
    if (list) list.push(show);
    else groups.set(show.theatreName, [show]);
  }
  return Array.from(groups.entries());
}

export default function MovieDetailPage(): ReactElement {
  const router = useRouter();
  const rawId = router.query.id;
  const rawCity = router.query.city;
  const movieId = typeof rawId === 'string' && /^\d+$/.test(rawId) ? Number(rawId) : null;
  const city = typeof rawCity === 'string' && rawCity ? rawCity : null;

  const [movie, setMovie] = useState<MovieResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [language, setLanguage] = useState<string | null>(null);
  const dates = useMemo(() => nextDates(31), []);
  const [date, setDate] = useState<string>(() => localDateKey(new Date()));

  useEffect(() => {
    if (movieId === null || city === null) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadError(null);
    getMovieById(movieId, city)
      .then((detail) => {
        if (!cancelled) setMovie(detail);
      })
      .catch((err: ApiError) => {
        if (!cancelled) setLoadError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [movieId, city]);

  // Reset the language filter whenever the movie's city languages change.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLanguage(null);
  }, [movie?.id, city]);

  const query = useMemo(
    () =>
      movieId !== null && city !== null && date
        ? { movieId, city, date, language: language ?? undefined }
        : null,
    [movieId, city, date, language]
  );
  const { shows, loading, error } = useShows(query);

  const languages = movie?.languages ?? [];
  const theatreGroups = useMemo(() => groupByTheatre(shows), [shows]);

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
          ← All movies
        </Link>

        {loadError && (
          <p className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {loadError}
          </p>
        )}

        {movie && (
          <header className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start">
            {movie.posterUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={movie.posterUrl}
                alt={movie.title}
                className="h-56 w-40 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-56 w-40 items-center justify-center rounded-lg bg-zinc-200 text-zinc-500">
                No poster
              </div>
            )}
            <div>
              <h1 className="text-3xl font-semibold text-zinc-900">{movie.title}</h1>
              <p className="mt-1 text-sm text-zinc-600">
                {movie.certificate} · {movie.genre} · {movie.durationMinutes} mins ·{' '}
                {city}
              </p>
              <p className="mt-3 max-w-2xl text-sm text-zinc-700">{movie.description}</p>
              {languages.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Language
                  </span>
                  <button
                    onClick={() => setLanguage(null)}
                    className={`rounded-full px-3 py-1 text-sm ${
                      language === null
                        ? 'bg-zinc-900 text-white'
                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                    }`}
                  >
                    All
                  </button>
                  {languages.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setLanguage(lang)}
                      className={`rounded-full px-3 py-1 text-sm ${
                        language === lang
                          ? 'bg-zinc-900 text-white'
                          : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </header>
        )}

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Dates
          </h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {dates.map((d) => {
              const key = localDateKey(d);
              const label = key === localDateKey(new Date()) ? 'Today' : String(d.getDate());
              return (
                <button
                  key={key}
                  onClick={() => setDate(key)}
                  className={`min-w-14 rounded-lg border px-3 py-2 text-sm ${
                    date === key
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  <span className="block text-xs uppercase text-inherit opacity-70">
                    {d.toLocaleDateString('en-IN', { weekday: 'short' })}
                  </span>
                  <span className="block font-medium">{label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Showtimes in {city ?? '…'}
          </h2>

          {loading && (
            <div className="inline-block h-6 w-6 animate-spin rounded-full border-4 border-solid border-zinc-900 border-r-transparent" />
          )}

          {error && !loading && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {error}
            </p>
          )}

          {!loading && !error && theatreGroups.length === 0 && (
            <p className="text-zinc-600">
              No shows for this movie, date and language combination.
            </p>
          )}

          {!loading && theatreGroups.map(([theatreName, theatreShows]) => (
            <div
              key={theatreName}
              className="mb-4 rounded-lg border border-zinc-200 bg-white p-4"
            >
              <h3 className="mb-3 text-base font-semibold text-zinc-900">
                {theatreName}
              </h3>
              <div className="flex flex-wrap gap-2">
                {theatreShows.map((show) => (
                  <Link
                    key={show.id}
                    href={`/shows/${show.id}`}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900 hover:border-emerald-400"
                  >
                    <span className="font-semibold">{showTime(show.startsAt)}</span>
                    <span className="ml-2 opacity-80">
                      {show.language} · {rupeeFormat(Number(show.ticketPrice))} ·{' '}
                      {show.availableSeats} left
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
