import { useEffect, useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, Trophy } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { getDailyChallengeQuestions } from '../data/questions';
import { isFirebaseConfigured } from '../services/firebaseClient';
import {
  fetchOnlineLeaderboard,
  getDemoLeaderboard,
  type DailyAttemptRecord,
} from '../services/storageService';
import type { LeaderboardEntry, UserProfile } from '../types/game';
import { formatReadableDate, getKarachiDateKey } from '../utils/scoring';

interface DailyScreenProps {
  user: UserProfile;
  dailyAttempt: DailyAttemptRecord | null;
  onStartDaily: () => void;
  onNavigate: (path: AppRoute) => void;
}

export function DailyScreen({ user, dailyAttempt, onStartDaily, onNavigate }: DailyScreenProps) {
  const todayKey = getKarachiDateKey();
  const dailyQuestions = getDailyChallengeQuestions(todayKey);

  const [boardTab, setBoardTab] = useState<'demo' | 'online'>(
    isFirebaseConfigured ? 'online' : 'demo',
  );
  const [onlineEntries, setOnlineEntries] = useState<LeaderboardEntry[]>([]);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);

  const demoEntries = getDemoLeaderboard('daily', todayKey);

  useEffect(() => {
    if (user.isOnlineVerified) {
      setBoardTab('online');
    }
  }, [user.isOnlineVerified]);

  useEffect(() => {
    if (boardTab !== 'online' || !isFirebaseConfigured) return;
    let active = true;
    setOnlineLoading(true);
    setOnlineError(null);
    void fetchOnlineLeaderboard('daily', todayKey).then((res) => {
      if (!active) return;
      setOnlineEntries(res.entries);
      setOnlineError(res.error ?? null);
      setOnlineLoading(false);
    });
    return () => {
      active = false;
    };
  }, [boardTab, todayKey]);

  const activeEntries = boardTab === 'online' ? onlineEntries : demoEntries;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Daily Header Card */}
      <div className="rounded-2xl border border-bazaar bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-brand-text">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Daily Challenge · {formatReadableDate(todayKey)} (PKT)</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
              Today’s Five Bazaar Picks
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
              Every player gets the same five products for {formatReadableDate(todayKey)}. You have
              one completed attempt per account today — tie-breaker is lowest cumulative percentage
              error.
            </p>
          </div>

          {!dailyAttempt ? (
            <button
              type="button"
              onClick={onStartDaily}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-contrast transition-colors hover:bg-brand-hover whitespace-nowrap"
            >
              <span>Start Today’s Challenge</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <div className="rounded-xl bg-brand-soft px-5 py-3 text-right">
              <div className="flex items-center justify-end gap-1.5 text-xs font-semibold text-brand-text">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Completed Today</span>
              </div>
              <div className="font-mono-tabular mt-1 text-2xl font-bold text-brand-text">
                {dailyAttempt.totalScore.toLocaleString()} / 5,000
              </div>
              <div className="text-xs text-ink-subtle">
                Total Error: {dailyAttempt.totalErrorPct.toFixed(1)}% · Exact:{' '}
                {dailyAttempt.exactCount}/5
              </div>
            </div>
          )}
        </div>

        {/* Daily Categories Preview (without spoiling item prices) */}
        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-bazaar pt-5 sm:grid-cols-5">
          {dailyQuestions.map((q, idx) => (
            <div key={q.id} className="rounded-xl bg-canvas p-3">
              <div className="text-xs font-medium text-ink-muted">Round {idx + 1}</div>
              <div className="mt-1 text-sm font-semibold text-ink">{q.category}</div>
              <div className="text-xs text-ink-muted">{q.difficulty}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Leaderboard Section */}
      <section className="mt-8 rounded-2xl border border-bazaar bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
              <Trophy className="h-5 w-5 text-mustard" aria-hidden="true" />
              <span>Daily Leaderboard</span>
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Demo local rankings are kept separate from verified online Firebase rankings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!user.isOnlineVerified && isFirebaseConfigured && (
              <button
                type="button"
                onClick={() => onNavigate('/auth')}
                className="cursor-pointer rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-brand-contrast hover:bg-brand-hover whitespace-nowrap"
              >
                Sign Up to Rank Online
              </button>
            )}
            <div className="flex rounded-lg bg-canvas p-1">
              <button
                type="button"
                onClick={() => setBoardTab('online')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  boardTab === 'online'
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Verified Online
              </button>
              <button
                type="button"
                onClick={() => setBoardTab('demo')}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  boardTab === 'demo'
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Demo / Local
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5">
          {boardTab === 'online' && !isFirebaseConfigured ? (
            <div className="rounded-xl bg-canvas p-6 text-center text-sm text-ink-muted">
              Verified online daily rankings require Firebase configuration. You are currently in
              Demo Mode — switch to <strong>Demo / Local</strong> to view your local scores.
            </div>
          ) : onlineLoading ? (
            <div className="py-8 text-center text-sm text-ink-muted">
              Loading verified rankings...
            </div>
          ) : onlineError ? (
            <div className="rounded-xl bg-terracotta-soft p-4 text-sm text-terracotta">
              {onlineError}
            </div>
          ) : activeEntries.length === 0 ? (
            <div className="rounded-xl bg-canvas p-6 text-center text-sm text-ink-muted">
              No daily entries recorded yet for {formatReadableDate(todayKey)}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-bazaar text-xs text-ink-muted">
                    <th className="py-2 pr-4 font-medium">Rank</th>
                    <th className="py-2 pr-4 font-medium">Player</th>
                    <th className="py-2 pr-4 font-medium">City</th>
                    <th className="py-2 pr-4 font-medium text-right">Error %</th>
                    <th className="py-2 font-medium text-right">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {activeEntries.map((entry, idx) => {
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
      </section>
    </div>
  );
}
