import type { ReactNode } from 'react';
import { AuthShell } from '@/components/auth-shell';

export function AdminAuthShell(props: { title: string; intro: ReactNode; children: ReactNode }) {
  return <AuthShell kicker="Platform administration" {...props} />;
}
