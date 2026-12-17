import { ArrowLeft } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';

interface NotFoundScreenProps {
  onNavigate: (path: AppRoute) => void;
}

export function NotFoundScreen({ onNavigate }: NotFoundScreenProps) {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="font-mono-tabular text-sm font-semibold text-[#0B5D3B]">404</div>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#1C2420] sm:text-4xl">
        This bazaar stall doesn’t exist
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#5A554C]">
        The page you’re looking for may have moved or the link is misspelled. Head back to the main
        dashboard to start a match.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/home')}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#0B5D3B] px-5 text-sm font-semibold text-[#FAF6EE] hover:bg-[#08472D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Go to Home Dashboard</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex h-11 cursor-pointer items-center rounded-xl border border-[#D4CBB3] bg-[#FFFDF8] px-5 text-sm font-semibold text-[#1C2420] hover:border-[#0B5D3B]"
        >
          Landing Page
        </button>
      </div>
    </div>
  );
}
