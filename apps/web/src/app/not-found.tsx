import Link from 'next/link';
import { primaryLinkClass, secondaryLinkClass, StatusPage } from '@/components/status-page';

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="This page does not exist"
      actions={
        <>
          <Link href="/" className={primaryLinkClass}>
            Go to the main site
          </Link>
          <Link href="/login" className={secondaryLinkClass}>
            Find your workspace
          </Link>
        </>
      }
    >
      Check the address. If you followed a link to your institute, its address may have changed.
    </StatusPage>
  );
}
