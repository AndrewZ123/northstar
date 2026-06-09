'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  PieChart,
  ArrowLeftRight,
  Landmark,
  TrendingUp,
  Target,
  CalendarClock,
  Settings,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/budget', label: 'Budget', icon: PieChart },
  { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { href: '/accounts', label: 'Accounts', icon: Landmark },
  { href: '/net-worth', label: 'Net Worth', icon: TrendingUp },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/recurring', label: 'Recurring', icon: CalendarClock },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-56 lg:fixed lg:inset-y-0 border-r bg-surface-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-14 border-b">
        <div className="flex items-center justify-center w-7 h-7 rounded-md bg-accent-600">
          <Star className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="text-sm font-semibold text-ink-primary tracking-tight">
          Northstar
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors',
                isActive
                  ? 'bg-surface-2 text-ink-primary font-medium'
                  : 'text-ink-secondary hover:bg-surface-1 hover:text-ink-primary'
              )}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t">
        <p className="text-2xs text-ink-disabled">v0.1.0 · Self-hosted</p>
      </div>
    </aside>
  );
}