'use client';

import Link from 'next/link';
import { useEffect } from 'react';

/** Shown when a page fails on the server, instead of the browser's bare error. */
export default function PageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p className="text-sm font-medium text-muted-foreground">Something went wrong</p>
      <h1 className="text-2xl font-semibold">This page could not open just now</h1>
      <p className="text-muted-foreground">
        Please try again in a moment. If it keeps happening, the site’s settings may need attention:
        the address <span className="font-mono text-foreground">/api/health</span> shows what is
        missing.
      </p>
      {error.digest && (
        <p className="font-mono text-xs text-muted-foreground">Reference {error.digest}</p>
      )}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Try again
        </button>
        <Link href="/" className="self-center text-primary underline-offset-4 hover:underline">
          Go to the main site
        </Link>
      </div>
    </main>
  );
}
