import type { ReactElement } from 'react';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useMovies } from '@/hooks';
import { getCities } from '@/services';
import { useProfile } from '@/context/ProfileContext';

const CITY_STORAGE_KEY = 'mb-city';

export default function Home(): ReactElement {
  const { movies, loading, error, fetchMovies } = useMovies();
  const { profile, logout } = useProfile();
  const [cities, setCities] = useState<string[]>([]);
  const [city, setCity] = useState<string | null>(null);

  // Load the city list and restore the visitor's last selection. localStorage
  // is only touched on the client, after mount, so SSR markup stays stable.
  useEffect(() => {
    let cancelled = false;
    const stored = typeof window !== 'undefined' ? window.localStorage.getItem(CITY_STORAGE_KEY) : null;
    getCities()
      .then((list) => {
        if (cancelled) return;
        setCities(list);
        setCity(stored && list.includes(stored) ? stored : (list[0] ?? null));
      })
      .catch(() => {
        if (!cancelled) setCity(stored ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (city !== null) void fetchMovies(city);
  }, [city, fetchMovies]);

  const changeCity = useCallback((next: string) => {
    setCity(next);
    window.localStorage.setItem(CITY_STORAGE_KEY, next);
  }, []);

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col items-center gap-4">
          <div className="flex w-full items-center justify-between">
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">
              Movie Booking
            </h1>
            {profile && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-zinc-600">
                  Hi, <span className="font-medium text-zinc-900">{profile.name}</span>
                </span>
                <Link
                  href="/profile"
                  className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  My Bookings
                </Link>
                <button
                  onClick={logout}
                  className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
          <p className="text-lg text-zinc-600">
            Pick a city, browse what&apos;s playing, and explore showtimes.
          </p>
          <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
            City
            <select
              value={city ?? ''}
              onChange={(event) => changeCity(event.target.value)}
              disabled={cities.length === 0}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none"
            >
              {cities.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </header>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-zinc-900 border-r-transparent" />
          </div>
        )}

        {error && !loading && (
          <div className="mx-auto max-w-md rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <h2 className="mb-2 text-xl font-semibold text-red-900">
              Failed to load movies
            </h2>
            <p className="text-red-700">{error}</p>
            <button
              onClick={() => city && void fetchMovies(city)}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && movies.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie) => (
              <article
                key={movie.id}
                className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {movie.posterUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="h-64 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center bg-zinc-100 text-zinc-400">
                    No poster
                  </div>
                )}
                <div className="p-6">
                  <h2 className="mb-2 text-xl font-semibold text-zinc-900">
                    {movie.title}
                  </h2>
                  <div className="mb-3 flex flex-wrap gap-2 text-sm">
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700">
                      {movie.language}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700">
                      {movie.genre}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700">
                      {movie.certificate}
                    </span>
                  </div>
                  <p className="mb-4 line-clamp-3 text-sm text-zinc-600">
                    {movie.description}
                  </p>
                  <div className="flex items-center justify-between border-t border-zinc-100 pt-4">
                    <span className="text-sm font-medium text-zinc-700">
                      {movie.durationMinutes} mins
                    </span>
                    {city && (
                      <Link
                        href={`/movies/${movie.id}?city=${encodeURIComponent(city)}`}
                        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
                      >
                        View showtimes
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && city !== null && movies.length === 0 && (
          <div className="mx-auto max-w-md py-12 text-center">
            <h2 className="mb-2 text-xl font-semibold text-zinc-900">
              No movies available
            </h2>
            <p className="text-zinc-600">
              Nothing is showing in {city} right now.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
