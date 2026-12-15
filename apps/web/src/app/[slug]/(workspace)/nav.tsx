'use client';

import {
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Settings,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { navIconClass, navLinkClass } from '@/components/nav-styles';
import { usePathname } from 'next/navigation';

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  students: GraduationCap,
  staff: Users,
  team: UserPlus,
  settings: Settings,
  billing: CreditCard,
};

export interface NavItem {
  key: keyof typeof ICONS;
  href: string;
  label: string;
}

export function WorkspaceNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Workspace"
      className="no-scrollbar flex gap-1 overflow-x-auto text-sm lg:flex-col"
    >
      {items.map(({ key, href, label }) => {
        const Icon = ICONS[key] ?? LayoutDashboard;
        const active = path === href || path.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={navLinkClass(active)}
          >
            <Icon className={navIconClass(active)} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
