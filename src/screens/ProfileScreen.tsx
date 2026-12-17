import { useEffect, useState } from 'react';
import { Check, LogOut, User } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import type { GameHistoryEntry, UserProfile } from '../types/game';
import { MAX_TOTAL_SCORE } from '../utils/scoring';

const CITIES = [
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

interface ProfileScreenProps {
  user: UserProfile;
  history: GameHistoryEntry[];
  onUpdateProfile: (displayName: string, city: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (path: AppRoute) => void;
}

export function ProfileScreen({
  user,
  history,
  onUpdateProfile,
  onSignOut,
  onNavigate,
}: ProfileScreenProps) {
  const [name, setName] = useState(user.displayName);
  const [city, setCity] = useState(user.city);
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setName(user.displayName);
    setCity(user.city);
  }, [user.uid, user.displayName, user.city]);

  const totalGames = history.length;
  const bestScore = history.reduce((m, g) => Math.max(m, g.totalScore), 0);
  const avgScore =
    totalGames > 0
      ? Math.round(history.reduce((sum, g) => sum + g.totalScore, 0) / totalGames)
      : 0;
  const avgError =
    totalGames > 0
      ? (history.reduce((sum, g) => sum + g.totalErrorPct, 0) / totalGames / 5).toFixed(1)
      : '0.0';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    setSaving(true);
    try {
      await onUpdateProfile(name.trim(), city);
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-bazaar pb-6">
        <div>
          <p className="text-sm font-medium text-brand-text">
            {user.isGuest ? 'Guest Profile (Local Browser)' : 'Verified Online Profile'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink sm:text-4xl">
            {user.displayName}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {user.city}
            {user.email ? ` · ${user.email}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user.isGuest && (
            <button
              type="button"
              onClick={() => onNavigate('/auth')}
              className="cursor-pointer rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand-text hover:bg-brand-soft"
            >
              Sign Up / Sign In Online
            </button>
          )}
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-bazaar-strong bg-surface px-4 py-2 text-sm font-medium text-ink-muted hover:border-terracotta hover:text-terracotta"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-bazaar bg-surface p-5">
          <div className="text-xs text-ink-muted">Matches Played</div>
          <div className="font-mono-tabular mt-1 text-2xl font-bold text-ink">
            {totalGames}
          </div>
        </div>
        <div className="rounded-2xl border border-bazaar bg-surface p-5">
          <div className="text-xs text-ink-muted">Best Score</div>
          <div className="font-mono-tabular mt-1 text-2xl font-bold text-brand-text">
            {bestScore.toLocaleString()}
          </div>
        </div>
        <div className="rounded-2xl border border-bazaar bg-surface p-5">
          <div className="text-xs text-ink-muted">Average Match Score</div>
          <div className="font-mono-tabular mt-1 text-2xl font-bold text-ink">
            {avgScore.toLocaleString()}
          </div>
        </div>
        <div className="rounded-2xl border border-bazaar bg-surface p-5">
          <div className="text-xs text-ink-muted">Avg Error / Round</div>
          <div className="font-mono-tabular mt-1 text-2xl font-bold text-ink">
            {avgError}%
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Edit Profile */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-bazaar bg-surface p-6 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <User className="h-4 w-4 text-brand-text" aria-hidden="true" />
            <span>Profile Details</span>
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-ink">
                Display Name
              </label>
              <input
                id="prof-name"
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-bazaar-strong bg-canvas px-3 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="prof-city" className="block text-xs font-semibold text-ink">
                City
              </label>
              <select
                id="prof-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-bazaar-strong bg-canvas px-3 text-sm text-ink"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={saving || name.trim().length < 2}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-contrast hover:bg-brand-hover disabled:opacity-60"
            >
              {savedFlag ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Saved</span>
                </>
              ) : (
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              )}
            </button>
          </div>
        </form>

        {/* Match History */}
        <section className="rounded-2xl border border-bazaar bg-surface p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-ink">Recent Game History</h2>

          {history.length === 0 ? (
            <div className="mt-6 rounded-xl bg-canvas p-8 text-center">
              <p className="text-sm text-ink-muted">
                You haven’t completed a match yet. Start a Quick Play or Daily Challenge!
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/quick-play')}
                className="mt-4 cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-contrast"
              >
                Play First Match
              </button>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-bazaar/60">
              {history.slice(0, 15).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <div className="font-semibold text-ink">
                      {item.mode === 'daily'
                        ? `Daily Challenge (${item.dailyDate})`
                        : item.mode === 'friends'
                          ? `Room ${item.roomCode}`
                          : `Quick Play · ${item.categoryFilter}`}
                    </div>
                    <div className="text-xs text-ink-muted">
                      {new Date(item.completedAt).toLocaleString()} · Error:{' '}
                      {item.totalErrorPct.toFixed(1)}%
                    </div>
                  </div>

                  <div className="font-mono-tabular text-right font-bold text-brand-text">
                    {item.totalScore.toLocaleString()}{' '}
                    <span className="text-xs font-normal text-ink-muted">
                      / {MAX_TOTAL_SCORE.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
