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
          <p className="flex items-center gap-1.5 text-sm font-medium text-[#0B5D3B]">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Standings</span>
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1C2420] sm:text-4xl">
            Leaderboards
          </h1>
          <p className="mt-1 text-sm text-[#5A554C]">
            Ranked by total score (max 5,000), broken by lowest cumulative percentage error.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Scope Selector */}
          <div className="flex rounded-lg bg-[#EFE7D4] p-1">
            <button
              type="button"
              onClick={() => setScope('daily')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                scope === 'daily'
                  ? 'bg-[#FFFDF8] text-[#1C2420] shadow-xs'
                  : 'text-[#5A554C] hover:text-[#1C2420]'
              }`}
            >
              Daily ({formatReadableDate(todayKey)})
            </button>
            <button
              type="button"
              onClick={() => setScope('all-time')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                scope === 'all-time'
                  ? 'bg-[#FFFDF8] text-[#1C2420] shadow-xs'
                  : 'text-[#5A554C] hover:text-[#1C2420]'
              }`}
            >
              All-Time
            </button>
          </div>

          {/* Demo vs Verified Online Separation */}
          <div className="flex rounded-lg bg-[#EFE7D4] p-1">
            <button
              type="button"
              onClick={() => setSourceTab('demo')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                sourceTab === 'demo'
                  ? 'bg-[#0B5D3B] text-[#FAF6EE]'
                  : 'text-[#5A554C] hover:text-[#1C2420]'
              }`}
            >
              Demo / Local
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('online')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                sourceTab === 'online'
                  ? 'bg-[#0B5D3B] text-[#FAF6EE]'
                  : 'text-[#5A554C] hover:text-[#1C2420]'
              }`}
            >
              Verified Online
            </button>
          </div>
        </div>
      </div>

      {/* Explicit Ranking Integrity Banner */}
      <div className="mt-6 rounded-xl border border-[#E5DEC9] bg-[#FFFDF8] px-4 py-3 text-xs text-[#5A554C]">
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

      <div className="mt-6 rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-4 sm:p-6">
        {sourceTab === 'online' && !isFirebaseConfigured ? (
          <div className="py-10 text-center">
            <p className="font-display text-lg font-semibold text-[#1C2420]">
              Firebase Not Configured
            </p>
            <p className="mt-1 text-sm text-[#5A554C]">
              Add your Firebase keys in <code className="font-mono">.env</code> to enable verified
              online leaderboards. Switch to <strong>Demo / Local</strong> to view local scores.
            </p>
          </div>
        ) : loading ? (
          <div className="py-10 text-center text-sm text-[#5A554C]">
            Fetching online leaderboard...
          </div>
        ) : error ? (
          <div className="rounded-xl bg-[#FAECE8] p-4 text-sm text-[#B84A2E]">{error}</div>
        ) : entries.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#5A554C]">
            No entries found for this leaderboard yet. Complete a match to post the first score!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DEC9] text-xs text-[#5A554C]">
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
                      className={`border-b border-[#EFE9D8] last:border-0 ${
                        isSelf ? 'bg-[#E9F3EE]/60' : ''
                      }`}
                    >
                      <td className="font-mono-tabular py-3 pr-4 font-semibold text-[#1C2420]">
                        #{idx + 1}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[#1C2420]">
                        {entry.displayName}
                        {isSelf ? ' (You)' : ''}
                      </td>
                      <td className="py-3 pr-4 text-[#5A554C]">{entry.city}</td>
                      <td className="py-3 pr-4 text-xs text-[#5A554C]">
                        {entry.mode === 'daily' ? 'Daily' : 'Quick Play'}
                      </td>
                      <td className="font-mono-tabular py-3 pr-4 text-right text-[#5A554C]">
                        {entry.totalErrorPct.toFixed(1)}%
                      </td>
                      <td className="font-mono-tabular py-3 text-right font-bold text-[#0B5D3B]">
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
