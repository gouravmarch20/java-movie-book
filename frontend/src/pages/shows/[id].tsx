import type { ReactElement } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useShowDetail } from '@/hooks';
import { Seat } from '@/types';
import { rupeeFormat } from '@/lib/format';

interface SeatRow {
  row: string;
  seats: Seat[];
}

/**
 * Seats arrive in row-major order (A1, A2, ... A12, B1, ...), so a stable
 * grouping by the label's leading letter preserves the layout.
 */
function toRows(seats: Seat[]): SeatRow[] {
  const rows: SeatRow[] = [];
  for (const seat of seats) {
    const row = seat.label.charAt(0);
    const current = rows[rows.length - 1];
    if (current && current.row === row) current.seats.push(seat);
    else rows.push({ row, seats: [seat] });
  }
  return rows;
}

function showStartsAt(iso: string): string {
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)}`;
}

export default function SeatMapPage(): ReactElement {
  const router = useRouter();
  const rawId = router.query.id;
  const showId = typeof rawId === 'string' && /^\d+$/.test(rawId) ? Number(rawId) : null;
  const { show, loading, error, retry } = useShowDetail(showId);

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
          ← All movies
        </Link>

        {loading && (
          <div className="mt-10 flex justify-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-zinc-900 border-r-transparent" />
          </div>
        )}

        {error && !loading && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-red-700">{error}</p>
            <button
              onClick={retry}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {show && (
          <>
            <header className="mt-6">
              <h1 className="text-2xl font-semibold text-zinc-900">{show.movieTitle}</h1>
              <p className="mt-1 text-sm text-zinc-600">
                {show.theatreName}, {show.city} · {show.language}
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                {showStartsAt(show.startsAt)} · {rupeeFormat(Number(show.ticketPrice))} ·{' '}
                {show.availableSeats} of {show.totalSeats} seats available
              </p>
            </header>

            <section className="mt-8 rounded-lg border border-zinc-200 bg-white p-6">
              <div className="mb-6 flex items-center justify-center">
                <div className="w-2/3 rounded-t-full border-8 border-zinc-800 bg-zinc-800 py-1 text-center text-xs font-semibold uppercase tracking-widest text-zinc-100">
                  Screen
                </div>
              </div>

              <div className="flex flex-col items-center gap-2">
                {toRows(show.seats).map(({ row, seats }) => (
                  <div key={row} className="flex items-center gap-2">
                    <span className="w-4 text-right text-xs font-semibold text-zinc-500">
                      {row}
                    </span>
                    <div className="flex gap-1">
                      {seats.map((seat) => (
                        <span
                          key={seat.label}
                          title={seat.reserved ? 'Reserved' : 'Available'}
                          className={`flex h-6 w-9 items-center justify-center rounded text-[10px] font-medium ${
                            seat.reserved
                              ? 'cursor-not-allowed bg-zinc-800 text-zinc-400'
                              : 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {seat.label.replace(/^[A-Z]/, '')}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex items-center justify-center gap-6 text-xs text-zinc-600">
                <span className="flex items-center gap-2">
                  <span className="inline-block h-4 w-6 rounded border border-emerald-300 bg-emerald-50" />
                  Available
                </span>
                <span className="flex items-center gap-2">
                  <span className="inline-block h-4 w-6 rounded bg-zinc-800" />
                  Reserved
                </span>
              </div>
            </section>

            <p className="mt-6 text-center text-sm text-zinc-500">
              Read-only preview for today. Seat selection and checkout arrive with the
              booking API.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
