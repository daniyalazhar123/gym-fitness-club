'use client';

import { useRouter, usePathname } from 'next/navigation';
import { signOut } from '@/lib/auth-client';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Text } from '@/components/ui/typography/text';
import { Badge } from '@/components/ui/badge';

const navItems = [
  { href: '/admin', label: 'Overview', icon: 'home' },
  { href: '/admin/members', label: 'Members', icon: 'users' },
  { href: '/admin/bookings', label: 'Bookings', icon: 'calendar' },
  { href: '/admin/leads', label: 'Contact Leads', icon: 'mail' },
  { href: '/admin/subscribers', label: 'Newsletter', icon: 'newsletter' },
  { href: '/admin/memberships', label: 'Memberships', icon: 'credit-card' },
];

function Icon({ name }: { name: string }) {
  const icons: Record<string, ReactElement> = {
    home: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    ),
    users: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    ),
    calendar: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    ),
    mail: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    ),
    newsletter: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
    ),
    'credit-card': (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    ),
  };

  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      {icons[name] || icons.home}
    </svg>
  );
}

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      <aside className="w-full md:w-64 md:min-h-screen border-b md:border-b-0 md:border-r border-border bg-card">
        <div className="p-4 md:p-6 border-b border-border flex items-center justify-between gap-3">
          <Link href="/admin" className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">
              A
            </div>
            <div className="min-w-0">
              <Text variant="body" className="font-bold">Admin Panel</Text>
              <Text variant="small" muted className="text-xs">AURA FITNESS</Text>
            </div>
          </Link>

          <div className="flex md:hidden items-center gap-2 shrink-0">
            <Link
              href="/dashboard"
              className="text-xs font-medium text-muted-foreground hover:text-foreground px-2.5 py-1.5 rounded-lg border border-border hover:bg-muted/50 transition-colors"
            >
              Dashboard
            </Link>
            <button
              type="button"
              onClick={() => signOut({ fetchOptions: { onSuccess: () => router.push('/') } })}
              className="text-xs font-medium text-muted-foreground hover:text-foreground px-2.5 py-1.5 rounded-lg border border-border hover:bg-muted/50 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>

        <nav className="p-3 md:p-4 flex md:flex-col gap-1 overflow-x-auto md:overflow-x-visible">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin' && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                }`}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block p-4 mt-auto border-t border-border">
          <div className="mb-3">
            <Text variant="small" muted>Logged in as</Text>
            <Text variant="body" className="text-sm truncate">{user.email}</Text>
            <Badge variant="accent" size="sm" className="mt-1">Administrator</Badge>
          </div>
          <div className="space-y-1">
            <Link
              href="/dashboard"
              className="block w-full text-left text-sm text-muted-foreground hover:text-foreground px-3 py-2 rounded-lg hover:bg-muted/50"
            >
              ← Back to Dashboard
            </Link>
            <button
              onClick={() => signOut({ fetchOptions: { onSuccess: () => router.push('/') } })}
              className="block w-full text-left text-sm text-muted-foreground hover:text-foreground px-3 py-2 rounded-lg hover:bg-muted/50"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
