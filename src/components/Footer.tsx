import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isFirebaseConfigured } from '../services/firebaseClient';
import {
  isSoundMuted,
  playGameTone,
  setSoundMuted,
  subscribeSoundMuted,
} from '../utils/scoring';
import { SITE_THEMES, type SiteTheme } from '../utils/theme';
import type { AppRoute } from './Navbar';

interface FooterProps {
  theme: SiteTheme;
  onChangeTheme: (theme: SiteTheme) => void;
  onNavigate: (path: AppRoute) => void;
}

export function Footer({ theme, onChangeTheme, onNavigate }: FooterProps) {
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());

  useEffect(() => {
    return subscribeSoundMuted(setMuted);
  }, []);

  const handleToggleSound = () => {
    const nextMuted = !muted;
    setSoundMuted(nextMuted);
    setMuted(nextMuted);
    if (!nextMuted) {
      playGameTone('good');
    }
  };

  return (
    <footer className="mt-16 border-t border-bazaar bg-canvas-alt">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-lg font-bold text-brand-text">KitnayKa?</span>
              <span className="font-urdu text-base text-ink" dir="rtl">
                کتنے کا؟
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Guess the price. Beat your friends. All prices in PKR (Demo dataset for gameplay;{' '}
              {isFirebaseConfigured ? 'Firebase Online Sync Ready' : 'Running in Local Demo Mode'}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
            <button
              type="button"
              onClick={() => onNavigate('/home')}
              className="cursor-pointer hover:text-brand-text whitespace-nowrap"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/daily')}
              className="cursor-pointer hover:text-brand-text whitespace-nowrap"
            >
              Daily Challenge
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/quick-play')}
              className="cursor-pointer hover:text-brand-text whitespace-nowrap"
            >
              Quick Play
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/friends')}
              className="cursor-pointer hover:text-brand-text whitespace-nowrap"
            >
              Challenge Friends
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/how-to-play')}
              className="cursor-pointer hover:text-brand-text whitespace-nowrap"
            >
              How to Play
            </button>
          </div>
        </div>

        {/* Footer Preferences: Sound Effects Toggle Switch + Pakistani Themes */}
        <div className="mt-6 flex flex-col gap-4 border-t border-bazaar pt-6 sm:flex-row sm:items-center sm:justify-between">
          {/* Sound Toggle Switch */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={!muted}
              aria-label="Toggle sound effects"
              onClick={handleToggleSound}
              className="inline-flex cursor-pointer items-center gap-3 rounded-xl border border-bazaar bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-brand-text" aria-hidden="true" />
              )}
              <span>Sound Effects</span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  muted ? 'bg-surface-soft' : 'bg-brand'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-surface transition-transform ${
                    muted ? 'translate-x-1' : 'translate-x-4.5'
                  }`}
                />
              </span>
              <span className="font-mono-tabular text-[11px] text-ink-muted">
                {muted ? 'Off' : 'On'}
              </span>
            </button>
          </div>

          {/* Pakistani Theme Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-ink-muted">Site Theme:</span>
            <div
              role="group"
              aria-label="Site Theme"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-bazaar bg-surface p-1"
            >
              {SITE_THEMES.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeTheme(item.id)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-brand text-brand-contrast'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
