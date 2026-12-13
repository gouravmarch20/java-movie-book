import type { ReactElement } from "react";

export default function Home(): ReactElement {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-50 px-6 text-center">
      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">
        Movie Booking
      </h1>
      <p className="max-w-md text-lg text-zinc-600">
        Frontend is up and running. Movie browsing and booking screens arrive in
        the next phase, wired to the Spring Boot API.
      </p>
    </main>
  );
}
