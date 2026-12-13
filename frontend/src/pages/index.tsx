import type { ReactElement } from "react";
import { useEffect } from "react";
import { useMovies } from "@/hooks";

export default function Home(): ReactElement {
  const { movies, loading, error, fetchMovies } = useMovies();

  useEffect(() => {
    fetchMovies();
  }, []);

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">
            Movie Booking
          </h1>
          <p className="mt-2 text-lg text-zinc-600">
            Browse available movies and book your tickets
          </p>
        </header>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-zinc-900 border-r-transparent"></div>
              <p className="text-lg text-zinc-600">Loading movies...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="mx-auto max-w-md rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <svg
              className="mx-auto mb-4 h-12 w-12 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h2 className="mb-2 text-xl font-semibold text-red-900">
              Failed to Load Movies
            </h2>
            <p className="text-red-700">{error}</p>
            <button
              onClick={fetchMovies}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Movies Grid */}
        {!loading && !error && movies.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie) => (
              <article
                key={movie.id}
                className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Movie Poster */}
                {movie.posterUrl ? (
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="h-64 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center bg-zinc-100">
                    <svg
                      className="h-24 w-24 text-zinc-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
                      />
                    </svg>
                  </div>
                )}

                {/* Movie Details */}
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
                    <button className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
                      Book Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && movies.length === 0 && (
          <div className="mx-auto max-w-md py-12 text-center">
            <svg
              className="mx-auto mb-4 h-16 w-16 text-zinc-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
              />
            </svg>
            <h2 className="mb-2 text-xl font-semibold text-zinc-900">
              No Movies Available
            </h2>
            <p className="text-zinc-600">
              Check back later for new movie listings
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
