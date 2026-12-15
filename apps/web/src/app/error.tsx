'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { primaryLinkClass, secondaryLinkClass, StatusPage } from '@/components/status-page';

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
    <StatusPage
      code="Oops"
      title="This page could not open just now"
      actions={
        <>
          <button type="button" onClick={reset} className={primaryLinkClass}>
            Try again
          </button>
          <Link href="/" className={secondaryLinkClass}>
            Go to the main site
          </Link>
        </>
      }
    >
      <p>
        Please try again in a moment. If it keeps happening, the site’s settings may need attention:
        the address <span className="font-mono text-navy">/api/health</span> shows what is missing.
      </p>
      {error.digest && (
        <p className="mt-4 inline-block rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-500">
          Reference {error.digest}
        </p>
      )}
    </StatusPage>
  );
}
