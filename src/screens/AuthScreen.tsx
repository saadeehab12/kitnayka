import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  Trophy,
  User,
} from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  signInWithGoogleFirebase,
} from '../services/firebaseClient';
import { savePendingOnlineCity } from '../services/storageService';
import type { UserProfile } from '../types/game';

const PAKISTANI_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Peshawar',
  'Multan',
  'Faisalabad',
  'Quetta',
  'Sialkot',
  'Hyderabad',
];

interface AuthScreenProps {
  user: UserProfile | null;
  authSyncError?: string | null;
  onGuestLogin: (displayName: string, city: string) => void;
  onOnlineAuthenticated: () => void;
  onNavigate: (path: AppRoute) => void;
}

export function AuthScreen({
  user,
  authSyncError,
  onGuestLogin,
  onOnlineAuthenticated,
  onNavigate,
}: AuthScreenProps) {
  const [onlineCity, setOnlineCity] = useState('Karachi');
  const [guestName, setGuestName] = useState('');
  const [guestCity, setGuestCity] = useState('Lahore');
  const [guestError, setGuestError] = useState<string | null>(null);

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = guestName.trim();
    if (trimmed.length < 2) {
      setGuestError('Please enter a display name (at least 2 characters).');
      return;
    }
    if (trimmed.length > 40) {
      setGuestError('Display name must be 40 characters or less.');
      return;
    }
    setGuestError(null);
    onGuestLogin(trimmed, guestCity);
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      savePendingOnlineCity(onlineCity);
      const signedUser = await signInWithGoogleFirebase();
      if (signedUser) {
        onOnlineAuthenticated();
      }
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const isAlreadyOnline = Boolean(user && !user.isGuest && user.isOnlineVerified);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-brand-text">Player Sign Up & Access</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Sign Up Online or Play as Guest
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Create your online profile in one click with Google to post verified scores on the live
          leaderboard, sync match history across devices, and play 4-player friend rooms — or jump
          in immediately as a local Guest.
        </p>
      </div>

      {isAlreadyOnline && user && (
        <div className="mt-8 rounded-2xl border border-brand bg-brand-soft/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-brand-text">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Signed In & Verified Online</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-ink">
                {user.displayName} ({user.city})
              </h2>
              {user.email && <p className="text-xs text-ink-muted">{user.email}</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/home')}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-contrast hover:bg-brand-hover"
              >
                <span>Play Game</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/leaderboard')}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-bazaar-strong bg-surface px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand-text"
              >
                <Trophy className="h-4 w-4" aria-hidden="true" />
                <span>Live Leaderboard</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Online Google Sign-Up / Sign-In */}
        <div className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">
                Online Account (Sign Up / Sign In)
              </h2>
              {isFirebaseConfigured ? (
                <CheckCircle2 className="h-5 w-5 text-brand-text" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-5 w-5 text-mustard" aria-hidden="true" />
              )}
            </div>

            {isFirebaseConfigured ? (
              <div className="mt-3 space-y-4 text-sm leading-relaxed text-ink-muted">
                <p>
                  One-click Google Sign-Up creates your KitnayKa? account automatically and unlocks:
                </p>
                <ul className="space-y-1.5 text-xs text-ink-subtle">
                  <li>· Verified Daily & All-Time live leaderboard rankings</li>
                  <li>· Cross-device game history and personal stats sync</li>
                  <li>· Real-time 4-player private Friend Rooms across phones</li>
                </ul>

                <div>
                  <label htmlFor="online-city" className="block text-sm font-semibold text-ink">
                    Your City (for new accounts)
                  </label>
                  <select
                    id="online-city"
                    value={onlineCity}
                    onChange={(e) => setOnlineCity(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-bazaar-strong bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                  >
                    {PAKISTANI_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-sm leading-relaxed text-ink-muted">
                  Firebase is not configured in this environment. Running in local Demo Mode.
                </p>
              </div>
            )}

            {(authError || authSyncError) && (
              <p
                role="alert"
                className="mt-4 flex items-start gap-1.5 rounded-xl bg-terracotta-soft p-3 text-xs font-medium text-terracotta"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError || authSyncError}</span>
              </p>
            )}
          </div>

          {isFirebaseConfigured && (
            <button
              type="button"
              disabled={authLoading}
              onClick={handleGoogleSignIn}
              className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-brand-contrast transition-colors hover:bg-brand-hover disabled:opacity-60"
            >
              {authLoading
                ? 'Connecting to Google...'
                : isAlreadyOnline
                  ? 'Switch Google Account'
                  : 'Sign Up / Continue with Google'}
            </button>
          )}
        </div>

        {/* Guest Mode Form */}
        <form
          onSubmit={handleGuestSubmit}
          className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">Guest Access</h2>
              <User className="h-5 w-5 text-ink-muted" aria-hidden="true" />
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Saves your game history, Daily Challenge attempt, and demo scores locally in this
              browser without signing up. You can still view the live leaderboard.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="guest-name" className="block text-sm font-semibold text-ink">
                  Display Name
                </label>
                <input
                  id="guest-name"
                  type="text"
                  maxLength={40}
                  placeholder="e.g. Saad Ahmed"
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    if (guestError) setGuestError(null);
                  }}
                  className="mt-1.5 h-11 w-full rounded-xl border border-bazaar-strong bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="guest-city" className="block text-sm font-semibold text-ink">
                  City
                </label>
                <select
                  id="guest-city"
                  value={guestCity}
                  onChange={(e) => setGuestCity(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-bazaar-strong bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                >
                  {PAKISTANI_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {guestError && (
              <p
                role="alert"
                className="mt-3 flex items-center gap-1.5 text-xs font-medium text-terracotta"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{guestError}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-6 h-11 w-full cursor-pointer rounded-xl border border-bazaar-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand-text"
          >
            Continue as Guest
          </button>
        </form>
      </div>
    </div>
  );
}
