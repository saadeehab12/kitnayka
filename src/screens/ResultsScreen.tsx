import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Check,
  Clock,
  Copy,
  RotateCcw,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { isFirebaseConfigured } from '../services/firebaseClient';
import { fetchOnlineLeaderboard, getDemoLeaderboard } from '../services/storageService';
import type {
  FriendRoom,
  GameHistoryEntry,
  LeaderboardEntry,
  Question,
  UserProfile,
} from '../types/game';
import {
  formatErrorPct,
  formatPkr,
  getKarachiDateKey,
  MAX_TOTAL_SCORE,
  ROUND_DURATION_SECONDS,
} from '../utils/scoring';

interface ResultsScreenProps {
  user: UserProfile;
  result: GameHistoryEntry;
  questions: Question[];
  savedOnline: boolean;
  saveError?: string;
  activeRoom: FriendRoom | null;
  onPlayAgain: () => void;
  onNavigate: (path: AppRoute) => void;
}

const SCORE_BUCKETS = [
  { label: '0–999', min: 0, max: 999 },
  { label: '1k–1.9k', min: 1000, max: 1999 },
  { label: '2k–2.9k', min: 2000, max: 2999 },
  { label: '3k–3.9k', min: 3000, max: 3999 },
  { label: '4k–5k', min: 4000, max: 5000 },
] as const;

export function ResultsScreen({
  user,
  result,
  questions,
  savedOnline,
  saveError,
  activeRoom,
  onPlayAgain,
  onNavigate,
}: ResultsScreenProps) {
  const [copied, setCopied] = useState(false);
  const [cohortEntries, setCohortEntries] = useState<LeaderboardEntry[]>([]);
  const [cohortLoading, setCohortLoading] = useState(false);

  const qMap = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const scope = result.mode === 'daily' ? 'daily' : 'all-time';
  const targetDate = result.dailyDate ?? getKarachiDateKey();

  // Fetch comparison pool: real Firestore rankings when logged in, demo pool in Guest Mode
  useEffect(() => {
    let active = true;
    if (user.isOnlineVerified && isFirebaseConfigured) {
      setCohortLoading(true);
      void fetchOnlineLeaderboard(scope, targetDate).then((res) => {
        if (!active) return;
        setCohortEntries(res.entries);
        setCohortLoading(false);
      });
    } else {
      setCohortEntries(getDemoLeaderboard(scope, targetDate));
      setCohortLoading(false);
    }
    return () => {
      active = false;
    };
  }, [user.isOnlineVerified, scope, targetDate]);

  // Detailed Round Insights
  const insights = useMemo(() => {
    const rounds = result.rounds;
    const sharpCount = rounds.filter(
      (r) => !r.timedOut && r.errorPct !== null && r.errorPct <= 15,
    ).length;
    const ballparkCount = rounds.filter(
      (r) => !r.timedOut && r.errorPct !== null && r.errorPct > 15 && r.errorPct <= 50,
    ).length;
    const timeoutCount = rounds.filter((r) => r.timedOut).length;

    const validRounds = rounds.filter((r) => !r.timedOut && r.errorPct !== null);
    const closestRound =
      validRounds.length > 0
        ? validRounds.reduce((best, r) =>
            (r.errorPct ?? 999) < (best.errorPct ?? 999) ? r : best,
          )
        : null;

    const bestRound =
      rounds.length > 0
        ? rounds.reduce((best, r) => (r.points > best.points ? r : best), rounds[0])
        : null;

    const avgErrorPerRound =
      rounds.length > 0 ? result.totalErrorPct / rounds.length : 0;

    const avgAnswerTimeSec =
      rounds.length > 0
        ? rounds.reduce(
            (sum, r) => sum + Math.max(1, ROUND_DURATION_SECONDS - (r.timeRemainingSec ?? 0)),
            0,
          ) / rounds.length
        : 0;

    // Signed bias: positive means player guessed higher than retail reference
    const signedErrors = validRounds.map((r) =>
      r.guessPkr !== null && r.actualPricePkr > 0
        ? ((r.guessPkr - r.actualPricePkr) / r.actualPricePkr) * 100
        : 0,
    );
    const avgBiasPct =
      signedErrors.length > 0
        ? signedErrors.reduce((s, v) => s + v, 0) / signedErrors.length
        : null;

    const biasLabel =
      avgBiasPct === null
        ? 'No completed guesses'
        : Math.abs(avgBiasPct) <= 5
          ? 'Balanced (±5%)'
          : avgBiasPct > 0
            ? `${avgBiasPct.toFixed(1)}% above market`
            : `${Math.abs(avgBiasPct).toFixed(1)}% below market`;

    return {
      sharpCount,
      ballparkCount,
      timeoutCount,
      closestRound,
      bestRound,
      avgErrorPerRound,
      avgAnswerTimeSec,
      biasLabel,
    };
  }, [result.rounds, result.totalErrorPct]);

  // Cohort Comparison ("How many players you were better than")
  const comparison = useMemo(() => {
    const others = cohortEntries.filter((e) => e.id !== result.id);
    const beatenCount = others.filter((other) => {
      if (result.totalScore > other.totalScore) return true;
      if (result.totalScore === other.totalScore) {
        return result.totalErrorPct < other.totalErrorPct;
      }
      return false;
    }).length;

    const aheadCount = others.length - beatenCount;
    const rank = aheadCount + 1;
    const totalCohort = others.length + 1;
    const betterThanPct =
      others.length > 0 ? Math.round((beatenCount / others.length) * 100) : 100;

    // Build 5-bucket score distribution including current run + others
    const allScores = [result.totalScore, ...others.map((o) => o.totalScore)];
    const userBucketIndex = SCORE_BUCKETS.findIndex(
      (b) => result.totalScore >= b.min && result.totalScore <= b.max,
    );

    const buckets = SCORE_BUCKETS.map((b, idx) => {
      const count = allScores.filter((s) => s >= b.min && s <= b.max).length;
      return {
        ...b,
        count,
        isUserBucket: idx === userBucketIndex,
        isLowerThanUser: idx < userBucketIndex,
      };
    });

    const maxBucketCount = Math.max(1, ...buckets.map((b) => b.count));

    return {
      otherPlayersCount: others.length,
      beatenCount,
      rank,
      totalCohort,
      betterThanPct,
      buckets,
      maxBucketCount,
    };
  }, [cohortEntries, result.id, result.totalErrorPct, result.totalScore]);

  const scoreRatio = result.totalScore / MAX_TOTAL_SCORE;
  const verdict =
    scoreRatio >= 0.85
      ? 'Bazaar Mastermind'
      : scoreRatio >= 0.65
        ? 'Sharp Market Instinct'
        : scoreRatio >= 0.4
          ? 'Solid Local Shopper'
          : 'Warm-Up Run';

  const handleCopyShare = async () => {
    const modeLabel =
      result.mode === 'daily'
        ? `Daily Challenge (${result.dailyDate})`
        : result.mode === 'friends'
          ? `Friend Room ${result.roomCode ?? ''}`
          : `Quick Play (${result.categoryFilter})`;

    const lines = [
      `KitnayKa? — ${modeLabel}`,
      `Score: ${result.totalScore.toLocaleString()} / 5,000 pts`,
      `Sharp Guesses (<=15%): ${insights.sharpCount}/5 · Cumulative Error: ${result.totalErrorPct.toFixed(1)}%`,
      comparison.otherPlayersCount > 0
        ? `Better than ${comparison.beatenCount} of ${comparison.otherPlayersCount} players (${comparison.betterThanPct}%)`
        : 'Rank #1 on the board',
      '',
      ...result.rounds.map((r, i) => {
        const mark = r.points === 1000 ? '[Exact]' : r.timedOut ? '[Timeout]' : `[+${r.points}]`;
        return `R${i + 1}: ${mark}`;
      }),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked cleanly ignored
    }
  };

  const sortedRoomPlayers = activeRoom
    ? Object.values(activeRoom.players).sort((a, b) => {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        return a.totalErrorPct - b.totalErrorPct;
      })
    : [];

  const bestRoundQuestion = insights.bestRound ? qMap.get(insights.bestRound.questionId) : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Top Score Summary */}
      <div className="rounded-2xl border border-bazaar bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-ink-muted">
              {result.mode === 'daily'
                ? `Daily Challenge · ${result.dailyDate}`
                : result.mode === 'friends'
                  ? `Challenge Friends · Room ${result.roomCode ?? ''}`
                  : `Quick Play · ${result.categoryFilter}`}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {verdict}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Played by <strong className="text-ink">{result.displayName}</strong> ({result.city})
              {' · '}
              {savedOnline ? 'Verified Online Score Saved' : 'Saved Locally (Demo Mode)'}
            </p>
            {saveError && (
              <p className="mt-1 text-xs font-medium text-terracotta">
                Online sync notice: {saveError}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-brand-soft px-5 py-3 text-right">
            <div className="text-xs font-medium text-brand-text">Final Score</div>
            <div className="font-mono-tabular text-3xl font-bold text-brand-text">
              {result.totalScore.toLocaleString()}
              <span className="text-base font-medium text-ink-muted"> / 5,000</span>
            </div>
          </div>
        </div>

        {/* Rich Match Insights Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-bazaar pt-5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-canvas p-3">
            <div className="text-xs text-ink-muted">Sharp Guesses</div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-brand-text">
              {insights.sharpCount} / 5
            </div>
            <div className="text-[11px] text-ink-muted">
              {result.exactCount} exact · {insights.ballparkCount} ballpark
            </div>
          </div>

          <div className="rounded-xl bg-canvas p-3">
            <div className="text-xs text-ink-muted">Closest Round</div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-ink">
              {insights.closestRound?.errorPct !== null && insights.closestRound?.errorPct !== undefined
                ? `${insights.closestRound.errorPct.toFixed(1)}%`
                : '—'}
            </div>
            <div className="truncate text-[11px] text-ink-muted">
              {bestRoundQuestion?.name ?? 'Best accuracy'}
            </div>
          </div>

          <div className="rounded-xl bg-canvas p-3">
            <div className="text-xs text-ink-muted">Avg Error / Round</div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-ink">
              {insights.avgErrorPerRound.toFixed(1)}%
            </div>
            <div className="text-[11px] text-ink-muted">
              Total: {result.totalErrorPct.toFixed(1)}%
            </div>
          </div>

          <div className="rounded-xl bg-canvas p-3">
            <div className="text-xs text-ink-muted">Best Round Score</div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-ink">
              +{insights.bestRound?.points ?? 0}
            </div>
            <div className="text-[11px] text-ink-muted">
              Avg {Math.round(result.totalScore / 5)} pts/round
            </div>
          </div>

          <div className="rounded-xl bg-canvas p-3">
            <div className="text-xs text-ink-muted">Answer Speed</div>
            <div className="font-mono-tabular mt-1 flex items-center gap-1 text-lg font-bold text-ink">
              <Clock className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
              <span>{insights.avgAnswerTimeSec.toFixed(1)}s</span>
            </div>
            <div className="text-[11px] text-ink-muted">
              {insights.timeoutCount === 0 ? 'Zero timeouts' : `${insights.timeoutCount} timed out`}
            </div>
          </div>

          <div className="rounded-xl bg-canvas p-3">
            <div className="text-xs text-ink-muted">Price Instinct</div>
            <div className="mt-1 flex items-center gap-1 text-sm font-bold text-ink">
              <Target className="h-3.5 w-3.5 shrink-0 text-mustard" aria-hidden="true" />
              <span className="truncate">{insights.biasLabel}</span>
            </div>
            <div className="text-[11px] text-ink-muted">Tendency vs retail</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-bazaar pt-5">
          {result.mode !== 'daily' && (
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-brand-contrast transition-colors hover:bg-brand-hover whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Play Again</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/leaderboard')}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-bazaar-strong bg-canvas px-5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand-text whitespace-nowrap"
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>View Leaderboard</span>
          </button>
          <button
            type="button"
            onClick={handleCopyShare}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-bazaar-strong bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-brand whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-brand-text" aria-hidden="true" />
                <span>Result Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Player Comparison & Score Distribution Graph */}
      <section className="mt-8 rounded-2xl border border-bazaar bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-brand-text">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>
                {user.isOnlineVerified
                  ? 'Live Verified Online Standing'
                  : 'Demo & Local Cohort Comparison'}
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-ink">
              {cohortLoading
                ? 'Calculating player comparison...'
                : comparison.otherPlayersCount === 0
                  ? 'You set the benchmark (#1 of 1 run)'
                  : `Better than ${comparison.beatenCount} of ${comparison.otherPlayersCount} ${
                      user.isOnlineVerified ? 'online players' : 'demo/local runs'
                    } (${comparison.betterThanPct}%)`}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              {user.isOnlineVerified
                ? `Real-time comparison across Firestore ${
                    result.mode === 'daily' ? 'Daily Challenge' : 'All-Time'
                  } submissions. Current rank: #${comparison.rank} of ${comparison.totalCohort}.`
                : 'Comparing against local & sample demo players. Sign in with Google to compare against actual online players.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-bazaar bg-canvas px-4 py-2 text-right">
              <div className="text-[11px] text-ink-muted">Beat Rate</div>
              <div className="font-mono-tabular text-xl font-bold text-brand-text">
                {comparison.betterThanPct}%
              </div>
            </div>
            {!user.isOnlineVerified && (
              <button
                type="button"
                onClick={() => onNavigate('/auth')}
                className="cursor-pointer rounded-xl bg-brand px-3.5 py-2.5 text-xs font-semibold text-brand-contrast hover:bg-brand-hover whitespace-nowrap"
              >
                Sign In for Live Stats
              </button>
            )}
          </div>
        </div>

        {/* Visual Score Distribution Bar Chart */}
        <div className="mt-6 rounded-xl border border-bazaar bg-canvas p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>Score Distribution ({comparison.totalCohort} total runs)</span>
            <span className="inline-flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-brand" />
                <span>Your bracket ({result.totalScore.toLocaleString()} pts)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-mustard/75" />
                <span>Outperformed</span>
              </span>
            </span>
          </div>

          <div className="grid grid-cols-5 items-end gap-3 pt-4" style={{ minHeight: '152px' }}>
            {comparison.buckets.map((bucket) => {
              const heightPct =
                bucket.count === 0
                  ? 8
                  : Math.max(18, Math.round((bucket.count / comparison.maxBucketCount) * 100));
              const barColor = bucket.isUserBucket
                ? 'bg-brand'
                : bucket.isLowerThanUser
                  ? 'bg-mustard/75'
                  : 'bg-surface-soft border border-bazaar-strong';

              return (
                <div key={bucket.label} className="flex flex-col items-center gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-ink">
                    {bucket.count}
                    {bucket.isUserBucket ? ' (You)' : ''}
                  </span>
                  <div className="flex h-28 w-full items-end justify-center">
                    <div
                      className={`w-full max-w-[56px] rounded-t-lg transition-all duration-300 ${barColor}`}
                      style={{ height: `${heightPct}%` }}
                      title={`${bucket.label}: ${bucket.count} players`}
                    />
                  </div>
                  <span
                    className={`font-mono-tabular text-[11px] ${
                      bucket.isUserBucket ? 'font-bold text-brand-text' : 'text-ink-muted'
                    }`}
                  >
                    {bucket.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Round-by-Round Points Mini Chart */}
          <div className="mt-5 border-t border-bazaar pt-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <TrendingUp className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
              <span>Round-by-Round Score Trajectory (out of 1,000 pts)</span>
            </div>
            <div className="space-y-2">
              {result.rounds.map((round, idx) => {
                const q = qMap.get(round.questionId);
                const pct = Math.max(3, Math.round((round.points / 1000) * 100));
                return (
                  <div key={round.questionId} className="grid grid-cols-[72px_1fr_72px] items-center gap-3 text-xs">
                    <span className="truncate font-medium text-ink-muted">
                      R{idx + 1} · {q?.category.split(' ')[0] ?? 'Item'}
                    </span>
                    <div className="h-2.5 overflow-hidden rounded-full bg-surface-soft">
                      <div
                        className={`h-full rounded-full ${
                          round.points >= 650
                            ? 'bg-brand'
                            : round.points >= 350
                              ? 'bg-mustard'
                              : 'bg-terracotta'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-tabular text-right font-semibold text-ink">
                      +{round.points}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Friend Room Live Standings (when played in a room) */}
      {result.mode === 'friends' && sortedRoomPlayers.length > 0 && (
        <section className="mt-8 rounded-2xl border border-bazaar bg-surface p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
              <Users className="h-5 w-5 text-brand-text" aria-hidden="true" />
              <span>Room {activeRoom?.code} Standings</span>
            </h2>
            <span className="text-xs text-ink-muted">
              Ranked by Score, then lowest Cumulative Error %
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-bazaar text-xs text-ink-muted">
                  <th className="py-2 pr-4 font-medium">Rank</th>
                  <th className="py-2 pr-4 font-medium">Player</th>
                  <th className="py-2 pr-4 font-medium">Progress</th>
                  <th className="py-2 pr-4 font-medium text-right">Error %</th>
                  <th className="py-2 font-medium text-right">Score</th>
                </tr>
              </thead>
              <tbody>
                {sortedRoomPlayers.map((player, idx) => (
                  <tr key={player.uid} className="border-b border-bazaar/60 last:border-0">
                    <td className="font-mono-tabular py-3 pr-4 font-semibold text-ink">
                      #{idx + 1}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-ink">{player.displayName}</div>
                      <div className="text-xs text-ink-muted">{player.city}</div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-ink-muted">
                      {player.finished ? 'Completed' : `${player.roundsCompleted}/5 rounds`}
                    </td>
                    <td className="font-mono-tabular py-3 pr-4 text-right text-ink-muted">
                      {player.totalErrorPct.toFixed(1)}%
                    </td>
                    <td className="font-mono-tabular py-3 text-right font-bold text-brand-text">
                      {player.totalScore.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Round-by-Round Breakdown */}
      <section className="mt-8 rounded-2xl border border-bazaar bg-surface p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
          <Award className="h-5 w-5 text-mustard" aria-hidden="true" />
          <span>Round-by-Round Breakdown</span>
        </h2>

        <div className="mt-4 divide-y divide-bazaar/60">
          {result.rounds.map((round, index) => {
            const q = qMap.get(round.questionId);
            return (
              <div
                key={round.questionId}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="text-xs text-ink-muted">
                    Round {index + 1} · {q?.category ?? 'Item'} · {q?.region ?? 'Pakistan'}
                  </div>
                  <div className="mt-0.5 font-semibold text-ink">
                    {q?.name ?? round.questionId}
                  </div>
                  <div className="text-xs text-ink-muted">{q?.spec}</div>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-right">
                  <div>
                    <div className="text-xs text-ink-muted">Your Guess</div>
                    <div className="font-mono-tabular text-sm font-semibold text-ink">
                      {round.guessPkr ? formatPkr(round.guessPkr) : 'Timeout'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-ink-muted">Reference</div>
                    <div className="font-mono-tabular text-sm font-semibold text-brand-text">
                      {formatPkr(round.actualPricePkr)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-ink-muted">Error</div>
                    <div className="font-mono-tabular text-sm font-medium text-ink-muted">
                      {formatErrorPct(round.errorPct)}
                    </div>
                  </div>
                  <div className="min-w-[74px]">
                    <div className="text-xs text-ink-muted">Points</div>
                    <div className="font-mono-tabular text-base font-bold text-brand-text">
                      +{round.points}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
