import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { getBookingById, updateBooking } from '@/services';
import { BookingResponse } from '@/types';
import { rupeeFormat } from '@/lib/format';
import { useProfile } from '@/context/ProfileContext';

function useCountdown(expiresAt: string | null): string | null {
  const [remaining, setRemaining] = useState<string | null>(null);

  useEffect(() => {
    if (!expiresAt) return;

    function tick() {
      const diff = new Date(expiresAt! + 'Z').getTime() - Date.now();
      if (diff <= 0) {
        setRemaining('00:00');
        return;
      }
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setRemaining(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    }

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  return remaining;
}

const STATUS_STYLES: Record<string, string> = {
  PENDING:   'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-700',
  EXPIRED:   'bg-zinc-100 text-zinc-600',
};

export default function BookingDetailPage(): ReactElement {
  const router = useRouter();
  const { profile } = useProfile();
  const rawId = router.query.id;
  const bookingId = typeof rawId === 'string' && /^\d+$/.test(rawId) ? Number(rawId) : null;

  const [booking, setBooking] = useState<BookingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const countdown = useCountdown(
    booking?.status === 'PENDING' ? booking.expiresAt : null
  );

  useEffect(() => {
    if (!bookingId) return;
    setLoading(true);
    getBookingById(bookingId)
      .then(setBooking)
      .catch((err: { message?: string }) => setError(err.message ?? 'Failed to load booking'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  async function handleAction(action: 'CONFIRM' | 'CANCEL') {
    if (!bookingId) return;
    if (!profile) {
      setActionError('Profile not loaded — please refresh the page');
      return;
    }
    setActing(true);
    setActionError(null);
    try {
      const updated = await updateBooking(bookingId, { customerId: profile.id, action });
      setBooking(updated);
    } catch (err: unknown) {
      setActionError((err as { message?: string })?.message ?? 'Action failed');
    } finally {
      setActing(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-xl">
        <Link href="/" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
          ← Home
        </Link>

        {loading && (
          <div className="mt-10 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-r-transparent" />
          </div>
        )}

        {error && (
          <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        {booking && (
          <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">

            {/* header */}
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-semibold text-zinc-900">{booking.movieTitle}</h1>
                <p className="mt-0.5 text-sm text-zinc-500">
                  {booking.theatreName}, {booking.city}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[booking.status]}`}>
                {booking.status}
              </span>
            </div>

            {/* 15 min countdown — only when PENDING */}
            {booking.status === 'PENDING' && countdown && (
              <div className="mt-4 flex items-center gap-3 rounded-lg bg-yellow-50 border border-yellow-200 px-4 py-3">
                <span className="text-2xl font-mono font-bold text-yellow-700">{countdown}</span>
                <p className="text-sm text-yellow-700">
                  Confirm before the timer runs out or your seats will be released.
                </p>
              </div>
            )}

            {/* details */}
            <dl className="mt-6 divide-y divide-zinc-100 text-sm">
              <div className="flex justify-between py-2">
                <dt className="text-zinc-500">Booking ID</dt>
                <dd className="font-medium text-zinc-900">#{booking.id}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-zinc-500">Customer</dt>
                <dd className="font-medium text-zinc-900">{booking.customerName}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-zinc-500">Seats</dt>
                <dd className="font-medium text-zinc-900">{booking.seatLabels.join(', ')}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-zinc-500">Total</dt>
                <dd className="font-semibold text-zinc-900">{rupeeFormat(booking.totalAmount)}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-zinc-500">Booked at</dt>
                <dd className="text-zinc-900">{booking.bookedAt.slice(0, 16).replace('T', ' ')}</dd>
              </div>
              {booking.confirmedAt && (
                <div className="flex justify-between py-2">
                  <dt className="text-zinc-500">Confirmed at</dt>
                  <dd className="text-zinc-900">{booking.confirmedAt.slice(0, 16).replace('T', ' ')}</dd>
                </div>
              )}
            </dl>

            {/* actions */}
            {actionError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>
            )}

            {booking.status === 'PENDING' && (
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => void handleAction('CONFIRM')}
                  disabled={acting}
                  className="flex-1 rounded-lg bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {acting ? 'Processing…' : 'Confirm Booking'}
                </button>
                <button
                  onClick={() => void handleAction('CANCEL')}
                  disabled={acting}
                  className="flex-1 rounded-lg border border-red-300 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            )}

            {booking.status === 'CONFIRMED' && (
              <div className="mt-6 flex gap-3">
                <div className="flex-1 rounded-lg bg-emerald-50 border border-emerald-200 py-2.5 text-center text-sm font-medium text-emerald-700">
                  ✓ Booking Confirmed
                </div>
                <button
                  onClick={() => void handleAction('CANCEL')}
                  disabled={acting}
                  className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            )}

            {(booking.status === 'CANCELLED' || booking.status === 'EXPIRED') && (
              <div className="mt-6 text-center">
                <Link
                  href="/"
                  className="inline-block rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-zinc-700"
                >
                  Browse movies
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
