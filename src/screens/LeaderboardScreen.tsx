import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { isFirebaseConfigured } from '../services/firebaseClient';
import { fetchOnlineLeaderboard, getDemoLeaderboard } from '../services/storageService';
import type { LeaderboardEntry, UserProfile } from '../types/game';
import { formatReadableDate, getKarachiDateKey } from '../utils/scoring';

interface LeaderboardScreenProps {
  user: UserProfile;
}

export function LeaderboardScreen({ user }: LeaderboardScreenProps) {
  const todayKey = getKarachiDateKey();
  const [scope, setScope] = useState<'daily' | 'all-time'>('daily');
  const [sourceTab, setSourceTab] = useState<'demo' | 'online'>(
    user.isOnlineVerified ? 'online' : 'demo',
  );
  const [onlineEntries, setOnlineEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const demoEntries = getDemoLeaderboard(scope, todayKey);

  useEffect(() => {
    if (sourceTab !== 'online' || !isFirebaseConfigured) return;
    let active = true;
    setLoading(true);
    setError(null);
    void fetchOnlineLeaderboard(scope, todayKey).then((res) => {
      if (!active) return;
      setOnlineEntries(res.entries);
      setError(res.error ?? null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [scope, sourceTab, todayKey]);

  const entries = sourceTab === 'online' ? onlineEntries : demoEntries;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-brand-text">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Standings</span>
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Leaderboards
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Ranked by total score (max 5,000), broken by lowest cumulative percentage error.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Scope Selector */}
          <div className="flex rounded-lg bg-surface-soft p-1">
            <button
              type="button"
              onClick={() => setScope('daily')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                scope === 'daily'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Daily ({formatReadableDate(todayKey)})
            </button>
            <button
              type="button"
              onClick={() => setScope('all-time')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                scope === 'all-time'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              All-Time
            </button>
          </div>

          {/* Demo vs Verified Online Separation */}
          <div className="flex rounded-lg bg-surface-soft p-1">
            <button
              type="button"
              onClick={() => setSourceTab('demo')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                sourceTab === 'demo'
                  ? 'bg-brand text-brand-contrast'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Demo / Local
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('online')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                sourceTab === 'online'
                  ? 'bg-brand text-brand-contrast'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Verified Online
            </button>
          </div>
        </div>
      </div>

      {/* Explicit Ranking Integrity Banner */}
      <div className="mt-6 rounded-xl border border-bazaar bg-surface px-4 py-3 text-xs text-ink-muted">
        {sourceTab === 'demo' ? (
          <span>
            Showing <strong>Demo & Local Rankings</strong> stored in your browser alongside sample
            demo players. These are separated from verified competitive online rankings.
          </span>
        ) : (
          <span>
            Showing <strong>Verified Online Rankings</strong> from Firestore. Note: client-side
            gameplay is self-reported and intended for friendly community competition.
          </span>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-bazaar bg-surface p-4 sm:p-6">
        {sourceTab === 'online' && !isFirebaseConfigured ? (
          <div className="py-10 text-center">
            <p className="font-display text-lg font-semibold text-ink">
              Firebase Not Configured
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Add your Firebase keys in <code className="font-mono">.env</code> to enable verified
              online leaderboards. Switch to <strong>Demo / Local</strong> to view local scores.
            </p>
          </div>
        ) : loading ? (
          <div className="py-10 text-center text-sm text-ink-muted">
            Fetching online leaderboard...
          </div>
        ) : error ? (
          <div className="rounded-xl bg-terracotta-soft p-4 text-sm text-terracotta">{error}</div>
        ) : entries.length === 0 ? (
          <div className="py-10 text-center text-sm text-ink-muted">
            No entries found for this leaderboard yet. Complete a match to post the first score!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-bazaar text-xs text-ink-muted">
                  <th className="py-2.5 pr-4 font-medium">Rank</th>
                  <th className="py-2.5 pr-4 font-medium">Player</th>
                  <th className="py-2.5 pr-4 font-medium">City</th>
                  <th className="py-2.5 pr-4 font-medium">Mode</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Error %</th>
                  <th className="py-2.5 font-medium text-right">Score</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, idx) => {
                  const isSelf = entry.uid === user.uid;
                  return (
                    <tr
                      key={entry.id}
                      className={`border-b border-bazaar/60 last:border-0 ${
                        isSelf ? 'bg-brand-soft/60' : ''
                      }`}
                    >
                      <td className="font-mono-tabular py-3 pr-4 font-semibold text-ink">
                        #{idx + 1}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-ink">
                        {entry.displayName}
                        {isSelf ? ' (You)' : ''}
                      </td>
                      <td className="py-3 pr-4 text-ink-muted">{entry.city}</td>
                      <td className="py-3 pr-4 text-xs text-ink-muted">
                        {entry.mode === 'daily' ? 'Daily' : 'Quick Play'}
                      </td>
                      <td className="font-mono-tabular py-3 pr-4 text-right text-ink-muted">
                        {entry.totalErrorPct.toFixed(1)}%
                      </td>
                      <td className="font-mono-tabular py-3 text-right font-bold text-brand-text">
                        {entry.totalScore.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
