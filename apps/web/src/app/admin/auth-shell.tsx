import type { ReactNode } from 'react';
import { AuthShell, type AuthAside } from '@/components/auth-shell';

const ADMIN_ASIDE: AuthAside = {
  heading: (
    <>
      Platform <span className="text-gradient-light">administration</span>
    </>
  ),
  text: 'Review new institutes, manage trials, plans and payments, and see every change in the audit history.',
  points: [
    {
      title: 'Payments and plans',
      text: 'Record payments and keep each school’s subscription up to date.',
    },
    {
      title: 'Trials on a clock',
      text: 'Trials start on approval, and expiry follows the plan settings.',
    },
    {
      title: 'Every action recorded',
      text: 'Sign-ins, approvals and changes are kept in the audit log.',
    },
  ],
};

export function AdminAuthShell(props: { title: string; intro: ReactNode; children: ReactNode }) {
  return <AuthShell kicker="Platform administration" aside={ADMIN_ASIDE} {...props} />;
}
