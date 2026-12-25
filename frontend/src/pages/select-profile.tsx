import type { ReactElement, FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useProfile } from '@/context/ProfileContext';
import { getAllCustomers, createCustomer } from '@/services';
import { CustomerResponse } from '@/types';

type View = 'list' | 'create';

export default function SelectProfilePage(): ReactElement {
  const router = useRouter();
  const { profile, setProfile } = useProfile();

  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>('list');

  // form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // already logged in → go home
  useEffect(() => {
    if (profile) void router.replace('/');
  }, [profile, router]);

  useEffect(() => {
    getAllCustomers()
      .then(setCustomers)
      .catch(() => setCustomers([]))
      .finally(() => setLoading(false));
  }, []);

  function pickProfile(customer: CustomerResponse) {
    setProfile(customer);
    void router.replace('/');
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setCreating(true);
    try {
      const created = await createCustomer({ name, email, phone, city: city || undefined });
      setProfile(created);
      void router.replace('/');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? 'Failed to create profile';
      setFormError(msg);
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
        {view === 'list' ? (
          <>
            <h1 className="mb-1 text-2xl font-semibold text-zinc-900">Select Profile</h1>
            <p className="mb-6 text-sm text-zinc-500">
              Pick an existing profile to continue booking.
            </p>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="h-7 w-7 animate-spin rounded-full border-4 border-zinc-900 border-r-transparent" />
              </div>
            ) : (
              <ul className="mb-4 divide-y divide-zinc-100">
                {customers.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => pickProfile(c)}
                      className="flex w-full items-center justify-between px-2 py-3 text-left hover:bg-zinc-50 rounded-lg transition"
                    >
                      <div>
                        <p className="font-medium text-zinc-900">{c.name}</p>
                        <p className="text-xs text-zinc-500">{c.email}</p>
                      </div>
                      {c.city && (
                        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-600">
                          {c.city}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <button
              onClick={() => setView('create')}
              className="w-full rounded-lg border-2 border-dashed border-zinc-300 py-3 text-sm font-medium text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 transition"
            >
              + Create New Profile
            </button>
          </>
        ) : (
          <>
            <h1 className="mb-1 text-2xl font-semibold text-zinc-900">Create Profile</h1>
            <p className="mb-6 text-sm text-zinc-500">Fill in your details to get started.</p>

            <form onSubmit={(e) => void handleCreate(e)} className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700">Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
                  placeholder="Gourav Shah"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700">Email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700">Phone</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
                  placeholder="9876543210"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-zinc-700">
                  City <span className="text-zinc-400">(optional)</span>
                </label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
                  placeholder="Mumbai"
                />
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setView('list'); setFormError(null); }}
                  className="flex-1 rounded-lg border border-zinc-300 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 rounded-lg bg-zinc-900 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
                >
                  {creating ? 'Creating…' : 'Create & Continue'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
