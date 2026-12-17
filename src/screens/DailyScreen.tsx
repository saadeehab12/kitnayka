import { useEffect, useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, Trophy } from 'lucide-react';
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
}

export function DailyScreen({ user, dailyAttempt, onStartDaily }: DailyScreenProps) {
  const todayKey = getKarachiDateKey();
  const dailyQuestions = getDailyChallengeQuestions(todayKey);

  const [boardTab, setBoardTab] = useState<'demo' | 'online'>(
    user.isOnlineVerified ? 'online' : 'demo',
  );
  const [onlineEntries, setOnlineEntries] = useState<LeaderboardEntry[]>([]);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineError, setOnlineError] = useState<string | null>(null);

  const demoEntries = getDemoLeaderboard('daily', todayKey);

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
      <div className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#0B5D3B]">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Daily Challenge · {formatReadableDate(todayKey)} (PKT)</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1C2420]">
              Today’s Five Bazaar Picks
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5A554C]">
              Every player gets the same five products for {formatReadableDate(todayKey)}. You have
              one completed attempt per account today — tie-breaker is lowest cumulative percentage
              error.
            </p>
          </div>

          {!dailyAttempt ? (
            <button
              type="button"
              onClick={onStartDaily}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-[#0B5D3B] px-6 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#08472D] whitespace-nowrap"
            >
              <span>Start Today’s Challenge</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <div className="rounded-xl bg-[#E9F3EE] px-5 py-3 text-right">
              <div className="flex items-center justify-end gap-1.5 text-xs font-semibold text-[#0B5D3B]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Completed Today</span>
              </div>
              <div className="font-mono-tabular mt-1 text-2xl font-bold text-[#0B5D3B]">
                {dailyAttempt.totalScore.toLocaleString()} / 5,000
              </div>
              <div className="text-xs text-[#433F37]">
                Total Error: {dailyAttempt.totalErrorPct.toFixed(1)}% · Exact:{' '}
                {dailyAttempt.exactCount}/5
              </div>
            </div>
          )}
        </div>

        {/* Daily Categories Preview (without spoiling item prices) */}
        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#E5DEC9] pt-5 sm:grid-cols-5">
          {dailyQuestions.map((q, idx) => (
            <div key={q.id} className="rounded-xl bg-[#FAF6EE] p-3">
              <div className="text-xs font-medium text-[#5A554C]">Round {idx + 1}</div>
              <div className="mt-1 text-sm font-semibold text-[#1C2420]">{q.category}</div>
              <div className="text-xs text-[#5A554C]">{q.difficulty}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Leaderboard Section */}
      <section className="mt-8 rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#1C2420]">
              <Trophy className="h-5 w-5 text-[#D99B16]" aria-hidden="true" />
              <span>Daily Leaderboard</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#5A554C]">
              Demo local rankings are kept separate from verified online Firebase rankings.
            </p>
          </div>

          <div className="flex rounded-lg bg-[#FAF6EE] p-1">
            <button
              type="button"
              onClick={() => setBoardTab('demo')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                boardTab === 'demo'
                  ? 'bg-[#FFFDF8] text-[#1C2420] shadow-xs'
                  : 'text-[#5A554C] hover:text-[#1C2420]'
              }`}
            >
              Demo / Local
            </button>
            <button
              type="button"
              onClick={() => setBoardTab('online')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                boardTab === 'online'
                  ? 'bg-[#FFFDF8] text-[#1C2420] shadow-xs'
                  : 'text-[#5A554C] hover:text-[#1C2420]'
              }`}
            >
              Verified Online
            </button>
          </div>
        </div>

        <div className="mt-5">
          {boardTab === 'online' && !isFirebaseConfigured ? (
            <div className="rounded-xl bg-[#FAF6EE] p-6 text-center text-sm text-[#5A554C]">
              Verified online daily rankings require Firebase configuration. You are currently in
              Demo Mode — switch to <strong>Demo / Local</strong> to view your local scores.
            </div>
          ) : onlineLoading ? (
            <div className="py-8 text-center text-sm text-[#5A554C]">
              Loading verified rankings...
            </div>
          ) : onlineError ? (
            <div className="rounded-xl bg-[#FAECE8] p-4 text-sm text-[#B84A2E]">
              {onlineError}
            </div>
          ) : activeEntries.length === 0 ? (
            <div className="rounded-xl bg-[#FAF6EE] p-6 text-center text-sm text-[#5A554C]">
              No daily entries recorded yet for {formatReadableDate(todayKey)}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5DEC9] text-xs text-[#5A554C]">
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
      </section>
    </div>
  );
}
