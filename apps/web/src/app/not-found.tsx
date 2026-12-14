import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="text-2xl font-semibold">This page does not exist</h1>
      <p className="text-muted-foreground">Check the address, or go back to the main site.</p>
      <Link href="/" className="text-primary underline-offset-4 hover:underline">
        Go to the main site
      </Link>
    </main>
  );
}
