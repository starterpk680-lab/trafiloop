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
    <nav aria-label="Workspace" className="flex gap-1 overflow-x-auto text-sm lg:flex-col">
      {items.map(({ key, href, label }) => {
        const Icon = ICONS[key] ?? LayoutDashboard;
        const active = path === href || path.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-md px-3 py-2 ${
              active
                ? 'bg-primary/10 font-medium text-primary'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
