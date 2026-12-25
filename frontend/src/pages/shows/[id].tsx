import type { ReactElement } from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useShowDetail } from '@/hooks';
import { Seat } from '@/types';
import { rupeeFormat } from '@/lib/format';
import { useProfile } from '@/context/ProfileContext';
import { createBooking } from '@/services';

interface SeatRow {
  row: string;
  seats: Seat[];
}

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
  const { profile } = useProfile();
  const rawId = router.query.id;
  const showId = typeof rawId === 'string' && /^\d+$/.test(rawId) ? Number(rawId) : null;

  const { show, loading, error, retry } = useShowDetail(showId);

  const [selected, setSelected] = useState<string[]>([]);
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);

  function toggleSeat(label: string, reserved: boolean) {
    if (reserved) return;
    setSelected((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  }

  async function handleBook() {
    if (!showId || !profile || selected.length === 0) return;
    setBooking(true);
    setBookError(null);
    try {
      const res = await createBooking(showId, {
        customerId: profile.id,
        seatLabels: selected,
      });
      void router.push(`/booking/${res.id}`);
    } catch (err: unknown) {
      setBookError((err as { message?: string })?.message ?? 'Booking failed');
      setBooking(false);
    }
  }

  const total = show ? show.ticketPrice * selected.length : 0;

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
          ← All movies
        </Link>

        {loading && (
          <div className="mt-10 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-r-transparent" />
          </div>
        )}

        {error && !loading && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-red-700">{error}</p>
            <button onClick={retry} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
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
                {showStartsAt(show.startsAt)} · {rupeeFormat(show.ticketPrice)} per seat ·{' '}
                {show.availableSeats} of {show.totalSeats} available
              </p>
            </header>

            {/* seat grid */}
            <section className="mt-8 rounded-lg border border-zinc-200 bg-white p-6">
              <div className="mb-6 flex items-center justify-center">
                <div className="w-2/3 rounded-t-full border-8 border-zinc-800 bg-zinc-800 py-1 text-center text-xs font-semibold uppercase tracking-widest text-zinc-100">
                  Screen
                </div>
              </div>

              <div className="flex flex-col items-center gap-2">
                {toRows(show.seats).map(({ row, seats }) => (
                  <div key={row} className="flex items-center gap-2">
                    <span className="w-4 text-right text-xs font-semibold text-zinc-500">{row}</span>
                    <div className="flex gap-1">
                      {seats.map((seat) => {
                        const isSelected = selected.includes(seat.label);
                        return (
                          <button
                            key={seat.label}
                            disabled={seat.reserved}
                            onClick={() => toggleSeat(seat.label, seat.reserved)}
                            title={seat.reserved ? 'Reserved' : isSelected ? 'Deselect' : 'Select'}
                            className={`flex h-6 w-9 items-center justify-center rounded text-[10px] font-medium transition
                              ${seat.reserved
                                ? 'cursor-not-allowed bg-zinc-800 text-zinc-400'
                                : isSelected
                                  ? 'bg-indigo-600 text-white'
                                  : 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              }`}
                          >
                            {seat.label.replace(/^[A-Z]/, '')}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* legend */}
              <div className="mt-6 flex items-center justify-center gap-6 text-xs text-zinc-600">
                <span className="flex items-center gap-2">
                  <span className="inline-block h-4 w-6 rounded border border-emerald-300 bg-emerald-50" />
                  Available
                </span>
                <span className="flex items-center gap-2">
                  <span className="inline-block h-4 w-6 rounded bg-indigo-600" />
                  Selected
                </span>
                <span className="flex items-center gap-2">
                  <span className="inline-block h-4 w-6 rounded bg-zinc-800" />
                  Reserved
                </span>
              </div>
            </section>

            {/* booking bar */}
            {selected.length > 0 && (
              <div className="mt-6 flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-6 py-4">
                <div>
                  <p className="text-sm text-zinc-600">
                    {selected.length} seat{selected.length > 1 ? 's' : ''} selected:{' '}
                    <span className="font-medium text-zinc-900">{selected.join(', ')}</span>
                  </p>
                  <p className="mt-0.5 text-lg font-semibold text-zinc-900">
                    {rupeeFormat(total)}
                  </p>
                </div>
                <button
                  onClick={() => void handleBook()}
                  disabled={booking}
                  className="rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
                >
                  {booking ? 'Booking…' : 'Book Now'}
                </button>
              </div>
            )}

            {bookError && (
              <p className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{bookError}</p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
