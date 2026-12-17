import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { UserProfile } from '../types/game';

export type AppRoute =
  | '/'
  | '/home'
  | '/auth'
  | '/daily'
  | '/quick-play'
  | '/friends'
  | '/play'
  | '/results'
  | '/leaderboard'
  | '/profile'
  | '/how-to-play'
  | '/404';

interface NavbarProps {
  currentPath: string;
  user: UserProfile | null;
  onNavigate: (path: AppRoute) => void;
}

const NAV_LINKS: { label: string; path: AppRoute }[] = [
  { label: 'Home', path: '/home' },
  { label: 'Daily', path: '/daily' },
  { label: 'Quick Play', path: '/quick-play' },
  { label: 'Friends', path: '/friends' },
  { label: 'Leaderboard', path: '/leaderboard' },
];

export function Navbar({ currentPath, user, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (path: AppRoute) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DEC9] bg-[#FAF6EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single clean wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="font-display cursor-pointer text-xl font-bold tracking-tight text-[#0B5D3B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B5D3B]"
        >
          KitnayKa?
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => {
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`cursor-pointer border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B5D3B] ${
                  active
                    ? 'border-[#0B5D3B] text-[#0B5D3B]'
                    : 'border-transparent text-[#5A554C] hover:border-[#D99B16] hover:text-[#1C2420]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav('/how-to-play')}
            className={`cursor-pointer border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B5D3B] ${
              currentPath === '/how-to-play'
                ? 'border-[#0B5D3B] text-[#0B5D3B]'
                : 'border-transparent text-[#5A554C] hover:border-[#D99B16] hover:text-[#1C2420]'
            }`}
          >
            Rules
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleNav('/profile')}
              className="hidden cursor-pointer rounded-lg border border-[#D8CEB4] bg-[#FFFDF8] px-4 py-2 text-sm font-semibold text-[#1C2420] transition-colors hover:border-[#0B5D3B] hover:text-[#0B5D3B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5D3B] md:inline-flex"
            >
              <span className="max-w-[140px] truncate">{user.displayName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('/auth')}
              className="hidden cursor-pointer rounded-lg bg-[#0B5D3B] px-4 py-2 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#08472D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5D3B] md:inline-flex"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E5DEC9] bg-[#FFFDF8] text-[#1C2420] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5DEC9] bg-[#FFFDF8] px-4 py-4 md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {[...NAV_LINKS, { label: 'How to Play', path: '/how-to-play' as AppRoute }].map(
              (item) => {
                const active = currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNav(item.path)}
                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium ${
                      active
                        ? 'bg-[#E9F3EE] text-[#0B5D3B]'
                        : 'text-[#1C2420] hover:bg-[#FAF6EE]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              },
            )}
            <div className="mt-2 border-t border-[#E5DEC9] pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => handleNav('/profile')}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg border border-[#D8CEB4] bg-[#FAF6EE] px-4 py-2 text-sm font-semibold text-[#1C2420]"
                >
                  Profile ({user.displayName})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('/auth')}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#0B5D3B] px-4 py-2 text-sm font-semibold text-[#FAF6EE]"
                >
                  Sign In / Guest Access
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
