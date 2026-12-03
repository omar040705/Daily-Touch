'use client';

import { MenuIcon, XIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/profile', label: 'Profile' },
  { href: '/training', label: 'Training' },
  { href: '/milestones', label: 'Milestones' },
  { href: '/matchday', label: 'Matchday' },
  { href: '/locker-room', label: 'Locker Room' },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return NAV.map((item) => {
    const active = isActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'rounded-md px-2 py-1.5 text-sm hover:bg-muted',
          active && 'font-semibold text-foreground',
          !active && 'text-muted-foreground',
        )}
      >
        {item.label}
      </Link>
    );
  });
}

/** Inline links from `sm` up; below that, a menu button that opens them as a list. */
export function NavMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav className="hidden flex-1 gap-1 sm:flex" aria-label="Main">
        <NavLinks pathname={pathname} />
      </nav>
      <Button
        variant="ghost"
        size="icon"
        className="sm:hidden"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <XIcon /> : <MenuIcon />}
      </Button>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="order-last flex w-full flex-col border-t pt-2 sm:hidden"
        >
          <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
        </nav>
      )}
    </>
  );
}
