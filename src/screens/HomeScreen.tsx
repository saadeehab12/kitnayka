import { ArrowRight, Calendar, Play, Trophy, Users, Zap } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { CategoryPhoto } from '../components/ProductVisual';
import { CATEGORY_META, QUESTION_BANK } from '../data/questions';
import type { DailyAttemptRecord } from '../services/storageService';
import {
  ALL_CATEGORIES,
  type ActiveGameSession,
  type Category,
  type GameHistoryEntry,
  type UserProfile,
} from '../types/game';
import { formatReadableDate, getKarachiDateKey } from '../utils/scoring';

interface HomeScreenProps {
  user: UserProfile;
  activeSession: ActiveGameSession | null;
  dailyAttempt: DailyAttemptRecord | null;
  history: GameHistoryEntry[];
  onResumeGame: () => void;
  onStartDaily: () => void;
  onStartQuickCategory: (category: Category | 'All') => void;
  onNavigate: (path: AppRoute) => void;
}

export function HomeScreen({
  user,
  activeSession,
  dailyAttempt,
  history,
  onResumeGame,
  onStartDaily,
  onStartQuickCategory,
  onNavigate,
}: HomeScreenProps) {
  const todayKey = getKarachiDateKey();
  const bestScore = history.reduce((max, item) => Math.max(max, item.totalScore), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-bazaar pb-6">
        <div>
          <p className="text-sm font-medium text-ink-muted">
            {user.isGuest ? 'Guest Session (Local Demo Mode)' : 'Signed In Player'} · {user.city}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Assalam-o-Alaikum, {user.displayName}
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <div>
            <div className="text-xs text-ink-muted">Games Played</div>
            <div className="font-mono-tabular text-xl font-bold text-ink">
              {history.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-ink-muted">Personal Best</div>
            <div className="font-mono-tabular text-xl font-bold text-brand-text">
              {bestScore.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Resume Active Game Banner if interrupted */}
      {activeSession && activeSession.phase !== 'FINISHED' && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-mustard bg-mustard-soft p-5">
          <div>
            <div className="text-xs font-semibold text-mustard-text">
              In-Progress Game Saved
            </div>
            <p className="mt-0.5 font-display text-lg font-bold text-ink">
              {activeSession.mode === 'daily'
                ? 'Daily Challenge'
                : activeSession.mode === 'friends'
                  ? `Friend Room ${activeSession.roomCode ?? ''}`
                  : `Quick Play (${activeSession.categoryFilter})`}{' '}
              — Round {activeSession.currentRoundIndex + 1} of {activeSession.questions.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onResumeGame}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-brand-contrast hover:bg-brand-hover"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Resume Match</span>
          </button>
        </div>
      )}

      {/* Primary Mode Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Daily Challenge */}
        <div className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
              <span>{formatReadableDate(todayKey)} (PKT)</span>
              <Calendar className="h-4 w-4 text-brand-text" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink">Daily Challenge</h2>
            {dailyAttempt ? (
              <div className="mt-3 rounded-xl bg-brand-soft p-4">
                <div className="text-xs font-medium text-brand-text">Completed Today</div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold text-brand-text">
                  {dailyAttempt.totalScore.toLocaleString()} / 5,000
                </div>
                <div className="mt-1 text-xs text-ink-subtle">
                  Cumulative error: {dailyAttempt.totalErrorPct.toFixed(1)}%
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                5 fixed items for everyone today. One attempt per day — lock in your best score.
              </p>
            )}
          </div>
          <div className="mt-6 flex items-center gap-3">
            {dailyAttempt ? (
              <button
                type="button"
                onClick={() => onNavigate('/daily')}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand px-4 text-sm font-semibold text-brand-text hover:bg-brand-soft"
              >
                <span>View Daily Board</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartDaily}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-contrast hover:bg-brand-hover"
              >
                <span>Play Daily</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Play */}
        <div className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
              <span>Unlimited Games</span>
              <Zap className="h-4 w-4 text-mustard" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink">Quick Play</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Jump into 5 random items across all categories, or focus on groceries, food, tech,
              fashion, vehicles, or lifestyle.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onStartQuickCategory('All')}
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-btn-dark px-4 text-sm font-semibold text-btn-dark-text hover:bg-brand hover:text-brand-contrast"
            >
              <span>Random Mix</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/quick-play')}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-bazaar-strong bg-canvas px-4 text-sm font-semibold text-ink hover:border-brand"
            >
              Pick Category
            </button>
          </div>
        </div>

        {/* Challenge Friends */}
        <div className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
              <span>2 to 4 Players · Room Code</span>
              <Users className="h-4 w-4 text-terracotta" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink">
              Challenge Friends
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Open a private 6-character room or enter a friend’s code to play the exact same 5
              items side by side.
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onNavigate('/friends')}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-bazaar-strong bg-canvas px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand-text"
            >
              <span>Create or Join Room</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Quick Launcher */}
      <section className="mt-12">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-ink">Jump into a category</h2>
          <button
            type="button"
            onClick={() => onNavigate('/leaderboard')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline"
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Leaderboards</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            const count = QUESTION_BANK.filter((q) => q.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onStartQuickCategory(category)}
                className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-bazaar bg-surface p-3.5 text-left transition-colors hover:border-brand"
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-soft">
                  <CategoryPhoto
                    category={category}
                    alt={category}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-ink-muted">
                    {count} items · {meta.sampleRange}
                  </div>
                  <div className="mt-0.5 truncate font-display text-base font-bold text-ink group-hover:text-brand-text">
                    {meta.label}
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-brand-text"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
