import { useState } from 'react';
import { AlertCircle, CheckCircle2, ShieldAlert, User } from 'lucide-react';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  signInWithGoogleFirebase,
} from '../services/firebaseClient';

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
  onGuestLogin: (displayName: string, city: string) => void;
  onOnlineAuthenticated: () => void;
}

export function AuthScreen({ onGuestLogin, onOnlineAuthenticated }: AuthScreenProps) {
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
      await signInWithGoogleFirebase();
      onOnlineAuthenticated();
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-[#0B5D3B]">Player Access</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1C2420] sm:text-4xl">
          Sign In Online or Play as Guest
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5A554C]">
          Sign in with Google to save verified scores, sync match history across devices, and play
          live 4-player friend rooms — or continue immediately as a local Guest.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Online Google Sign-In */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#1C2420]">
                Online Account (Google)
              </h2>
              {isFirebaseConfigured ? (
                <CheckCircle2 className="h-5 w-5 text-[#0B5D3B]" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-5 w-5 text-[#D99B16]" aria-hidden="true" />
              )}
            </div>

            {isFirebaseConfigured ? (
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#5A554C]">
                <p>
                  Firebase Authentication and Firestore are active. Sign in with Google to unlock:
                </p>
                <ul className="space-y-1.5 text-xs text-[#433F37]">
                  <li>· Verified Daily & All-Time online leaderboard rankings</li>
                  <li>· Cross-device game history and profile sync</li>
                  <li>· Real-time 4-player private Friend Rooms across devices</li>
                </ul>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-sm leading-relaxed text-[#5A554C]">
                  Firebase is not configured in this environment. Running in local Demo Mode.
                </p>
              </div>
            )}

            {authError && (
              <p
                role="alert"
                className="mt-4 flex items-center gap-1.5 text-xs font-medium text-[#B84A2E]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </p>
            )}
          </div>

          {isFirebaseConfigured && (
            <button
              type="button"
              disabled={authLoading}
              onClick={handleGoogleSignIn}
              className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0B5D3B] px-4 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#08472D] disabled:opacity-60"
            >
              {authLoading ? 'Connecting to Google...' : 'Continue with Google'}
            </button>
          )}
        </div>

        {/* Guest Mode Form */}
        <form
          onSubmit={handleGuestSubmit}
          className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#1C2420]">Guest Access</h2>
              <User className="h-5 w-5 text-[#5A554C]" aria-hidden="true" />
            </div>
            <p className="mt-1 text-sm text-[#5A554C]">
              Saves your game history, Daily Challenge attempt, and demo scores locally in this
              browser without signing in.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="guest-name"
                  className="block text-sm font-semibold text-[#1C2420]"
                >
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
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#D4CBB3] bg-[#FAF6EE] px-3.5 text-sm text-[#1C2420] focus:border-[#0B5D3B] focus:bg-[#FFFDF8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="guest-city"
                  className="block text-sm font-semibold text-[#1C2420]"
                >
                  City
                </label>
                <select
                  id="guest-city"
                  value={guestCity}
                  onChange={(e) => setGuestCity(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#D4CBB3] bg-[#FAF6EE] px-3.5 text-sm text-[#1C2420] focus:border-[#0B5D3B] focus:bg-[#FFFDF8] focus:outline-none"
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
                className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#B84A2E]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{guestError}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-6 h-11 w-full cursor-pointer rounded-xl border border-[#D4CBB3] bg-[#FAF6EE] px-4 text-sm font-semibold text-[#1C2420] transition-colors hover:border-[#0B5D3B] hover:text-[#0B5D3B]"
          >
            Continue as Guest
          </button>
        </form>
      </div>
    </div>
  );
}
