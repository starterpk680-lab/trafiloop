import type { ReactNode } from 'react';

/** Re-mounts on each page change, so every page enters with the same soft rise. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
