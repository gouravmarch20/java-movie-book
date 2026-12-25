import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useProfile } from '@/context/ProfileContext';
import { getCustomerBookings } from '@/services';
import { BookingResponse, BookingStatus } from '@/types';
import { rupeeFormat } from '@/lib/format';

const STATUS_STYLES: Record<BookingStatus, string> = {
  PENDING:   'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-700',
  EXPIRED:   'bg-zinc-100 text-zinc-600',
};

function formatDate(iso: string): string {
  return iso.slice(0, 16).replace('T', ' ');
}

export default function ProfilePage(): ReactElement {
  const router = useRouter();
  const { profile, logout } = useProfile();

  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Redirect to select-profile if not logged in
  useEffect(() => {
    if (!profile) {
      void router.replace('/select-profile');
    }
  }, [profile, router]);

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    getCustomerBookings(profile.id)
      .then((data) => {
        // most recent first
        setBookings(data.sort((a, b) => b.id - a.id));
      })
      .catch((err: { message?: string }) =>
        setError(err.message ?? 'Failed to load bookings')
      )
      .finally(() => setLoading(false));
  }, [profile]);

  // Show nothing until redirected
  if (!profile) return <main className="min-h-screen bg-zinc-50" />;

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-2xl">

        {/* top bar */}
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
            ← Home
          </Link>
          <button
            onClick={() => { logout(); void router.replace('/select-profile'); }}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
          >
            Logout
          </button>
        </div>

        {/* profile card */}
        <div className="mb-8 rounded-xl border border-zinc-200 bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-lg font-semibold text-white">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-semibold text-zinc-900">{profile.name}</h1>
              <p className="text-sm text-zinc-500">{profile.email}</p>
              {profile.city && (
                <p className="text-sm text-zinc-500">{profile.city}</p>
              )}
            </div>
          </div>
        </div>

        {/* bookings */}
        <h2 className="mb-4 text-lg font-semibold text-zinc-900">Your Bookings</h2>

        {loading && (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-r-transparent" />
          </div>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-xl border border-zinc-200 bg-white px-6 py-12 text-center">
            <p className="text-zinc-500">No bookings yet.</p>
            <Link
              href="/"
              className="mt-4 inline-block rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-zinc-700"
            >
              Browse movies
            </Link>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <ul className="flex flex-col gap-3">
            {bookings.map((booking) => (
              <li key={booking.id}>
                <Link
                  href={`/booking/${booking.id}`}
                  className="block rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-400 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-zinc-900">{booking.movieTitle}</p>
                      <p className="mt-0.5 truncate text-sm text-zinc-500">
                        {booking.theatreName}, {booking.city}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[booking.status]}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-zinc-600">
                    <span>
                      <span className="text-zinc-400">Seats </span>
                      {booking.seatLabels.join(', ')}
                    </span>
                    <span>
                      <span className="text-zinc-400">Total </span>
                      <span className="font-medium text-zinc-900">{rupeeFormat(booking.totalAmount)}</span>
                    </span>
                    <span>
                      <span className="text-zinc-400">Booked </span>
                      {formatDate(booking.bookedAt)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
