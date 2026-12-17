import { useState } from 'react';
import { Award, Check, Copy, RotateCcw, Trophy, Users } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import type { FriendRoom, GameHistoryEntry, Question } from '../types/game';
import { formatErrorPct, formatPkr, MAX_TOTAL_SCORE } from '../utils/scoring';

interface ResultsScreenProps {
  result: GameHistoryEntry;
  questions: Question[];
  savedOnline: boolean;
  saveError?: string;
  activeRoom: FriendRoom | null;
  onPlayAgain: () => void;
  onNavigate: (path: AppRoute) => void;
}

export function ResultsScreen({
  result,
  questions,
  savedOnline,
  saveError,
  activeRoom,
  onPlayAgain,
  onNavigate,
}: ResultsScreenProps) {
  const [copied, setCopied] = useState(false);

  const qMap = new Map(questions.map((q) => [q.id, q]));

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
      `Cumulative Error: ${result.totalErrorPct.toFixed(1)}% · Exact: ${result.exactCount}/5`,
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

        {/* Metrics Row */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-bazaar pt-5 sm:grid-cols-3">
          <div>
            <div className="text-xs text-ink-muted">Cumulative Error (Tie-Breaker)</div>
            <div className="font-mono-tabular mt-1 text-xl font-bold text-ink">
              {result.totalErrorPct.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-ink-muted">Exact Guesses</div>
            <div className="font-mono-tabular mt-1 text-xl font-bold text-ink">
              {result.exactCount} / 5
            </div>
          </div>
          <div>
            <div className="text-xs text-ink-muted">Average Points / Round</div>
            <div className="font-mono-tabular mt-1 text-xl font-bold text-ink">
              {Math.round(result.totalScore / 5).toLocaleString()} pts
            </div>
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
