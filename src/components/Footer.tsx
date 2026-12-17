import { isFirebaseConfigured } from '../services/firebaseClient';
import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (path: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-[#E5DEC9] bg-[#F4EEDF]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-baseline gap-3">
            <span className="font-display text-lg font-bold text-[#0B5D3B]">KitnayKa?</span>
            <span className="font-urdu text-base text-[#1C2420]" dir="rtl">
              کتنے کا؟
            </span>
          </div>
          <p className="mt-1 text-xs text-[#5A554C]">
            Guess the price. Beat your friends. All prices in PKR (Demo dataset for gameplay;{' '}
            {isFirebaseConfigured ? 'Firebase Online Sync Ready' : 'Running in Local Demo Mode'}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#5A554C]">
          <button
            type="button"
            onClick={() => onNavigate('/home')}
            className="cursor-pointer hover:text-[#0B5D3B] whitespace-nowrap"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/daily')}
            className="cursor-pointer hover:text-[#0B5D3B] whitespace-nowrap"
          >
            Daily Challenge
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/quick-play')}
            className="cursor-pointer hover:text-[#0B5D3B] whitespace-nowrap"
          >
            Quick Play
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/friends')}
            className="cursor-pointer hover:text-[#0B5D3B] whitespace-nowrap"
          >
            Challenge Friends
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/how-to-play')}
            className="cursor-pointer hover:text-[#0B5D3B] whitespace-nowrap"
          >
            How to Play
          </button>
        </div>
      </div>
    </footer>
  );
}
