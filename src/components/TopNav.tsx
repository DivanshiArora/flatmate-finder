'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Heart, Home } from 'lucide-react';

interface TopNavProps {
  matchCount?: number;
}

export function TopNav({ matchCount = 0 }: TopNavProps) {
  const pathname = usePathname();

  const navItems = [
    { href: '/discover', label: 'Discover', Icon: Compass },
    { href: '/matches', label: 'Matches', Icon: Heart },
  ] as const;

  return (
    <header className="sticky top-0 z-20 border-b border-[#ECE8E0] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-slate-900 transition hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E85D4A] text-white shadow-xs">
            <Home className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>Flatmate Finder</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1.5">
          {navItems.map(({ href, label, Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#E85D4A] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-[#F5F2EC] hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
                {href === '/matches' && matchCount > 0 && (
                  <span
                    className={`ml-0.5 inline-flex min-w-4.5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                      isActive
                        ? 'bg-white/25 text-white'
                        : 'bg-[#FFF1EE] text-[#C84331]'
                    }`}
                  >
                    {matchCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
