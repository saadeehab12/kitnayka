import { ArrowRight, Calendar, Palette, Play, Trophy, Users, Zap } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { CategoryPhoto } from '../components/ProductVisual';
import { HeroThemeScenery } from '../components/ThemeScenery';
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
import { SITE_THEMES, type SiteTheme } from '../utils/theme';

interface HomeScreenProps {
  theme: SiteTheme;
  onChangeTheme: (theme: SiteTheme) => void;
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
  theme,
  onChangeTheme,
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
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Scenic Theme Welcome Banner */}
      <div
        className="relative overflow-hidden rounded-3xl border p-6 sm:p-8"
        style={{
          background: 'var(--kb-hero-surface)',
          borderColor: 'var(--kb-hero-border)',
        }}
      >
        <HeroThemeScenery theme={theme} />

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-brand-text sm:text-sm">
              {user.isGuest ? 'Guest Session (Local Demo Mode)' : 'Signed In Player'} · {user.city}
            </p>
            <h1
              className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--kb-hero-ink)' }}
            >
              Assalam-o-Alaikum, {user.displayName}
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--kb-hero-muted)' }}>
              Pick a mode below to test your instinct on everyday Pakistani PKR prices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div>
              <div className="text-xs" style={{ color: 'var(--kb-hero-muted)' }}>
                Games Played
              </div>
              <div
                className="font-mono-tabular text-xl font-bold"
                style={{ color: 'var(--kb-hero-ink)' }}
              >
                {history.length}
              </div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--kb-hero-muted)' }}>
                Personal Best
              </div>
              <div className="font-mono-tabular text-xl font-bold text-brand-text">
                {bestScore.toLocaleString()}
              </div>
            </div>
            <div
              role="group"
              aria-label="Choose Pakistani Theme"
              className="inline-flex items-center gap-1 rounded-xl border border-bazaar bg-surface/90 p-1"
            >
              <Palette className="ml-1.5 h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              {SITE_THEMES.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeTheme(item.id)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-brand text-brand-contrast'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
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

      {/* Jewel-Toned Primary Mode Cards */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Daily Challenge */}
        <div
          className="flex flex-col justify-between rounded-2xl border border-white/15 p-6 shadow-sm"
          style={{
            background: 'var(--kb-card-daily)',
            color: 'var(--kb-card-daily-ink)',
          }}
        >
          <div>
            <div
              className="flex items-center justify-between text-xs font-medium"
              style={{ color: 'var(--kb-card-daily-sub)' }}
            >
              <span>{formatReadableDate(todayKey)} (PKT)</span>
              <Calendar
                className="h-5 w-5"
                style={{ color: 'var(--kb-card-daily-accent)' }}
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold">
              {theme === 'lahore-sandstone' ? 'Aaj Ka Challenge' : 'Daily Challenge'}
            </h2>
            {dailyAttempt ? (
              <div className="mt-3 rounded-xl bg-black/25 p-4">
                <div
                  className="text-xs font-medium"
                  style={{ color: 'var(--kb-card-daily-accent)' }}
                >
                  Completed Today
                </div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold">
                  {dailyAttempt.totalScore.toLocaleString()} / 5,000
                </div>
                <div
                  className="mt-1 text-xs"
                  style={{ color: 'var(--kb-card-daily-sub)' }}
                >
                  Cumulative error: {dailyAttempt.totalErrorPct.toFixed(1)}%
                </div>
              </div>
            ) : (
              <p
                className="mt-2 text-sm leading-relaxed"
                style={{ color: 'var(--kb-card-daily-sub)' }}
              >
                5 fixed items for everyone today. One attempt per day — lock in your best score.
              </p>
            )}
          </div>
          <div className="mt-6 flex items-center gap-3">
            {dailyAttempt ? (
              <button
                type="button"
                onClick={() => onNavigate('/daily')}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/30 bg-black/20 px-4 text-sm font-semibold hover:bg-black/35"
              >
                <span>View Daily Board</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartDaily}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F4BC4A] px-4 text-sm font-bold text-[#1D1206] transition-opacity hover:opacity-95"
              >
                <span>Play Daily</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Play */}
        <div
          className="flex flex-col justify-between rounded-2xl border border-white/15 p-6 shadow-sm"
          style={{
            background: 'var(--kb-card-quick)',
            color: 'var(--kb-card-quick-ink)',
          }}
        >
          <div>
            <div
              className="flex items-center justify-between text-xs font-medium"
              style={{ color: 'var(--kb-card-quick-sub)' }}
            >
              <span>Unlimited Games</span>
              <Zap
                className="h-5 w-5"
                style={{ color: 'var(--kb-card-quick-accent)' }}
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold">Quick Play</h2>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: 'var(--kb-card-quick-sub)' }}
            >
              Jump into 5 random items across all categories, or focus on groceries, food, tech,
              fashion, vehicles, or lifestyle.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onStartQuickCategory('All')}
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-black/25 px-4 text-sm font-semibold hover:bg-black/40"
            >
              <span>Random Mix</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/quick-play')}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-current/25 px-4 text-sm font-semibold hover:bg-black/15"
            >
              Pick Category
            </button>
          </div>
        </div>

        {/* Challenge Friends */}
        <div
          className="flex flex-col justify-between rounded-2xl border border-white/15 p-6 shadow-sm"
          style={{
            background: 'var(--kb-card-friends)',
            color: 'var(--kb-card-friends-ink)',
          }}
        >
          <div>
            <div
              className="flex items-center justify-between text-xs font-medium"
              style={{ color: 'var(--kb-card-friends-sub)' }}
            >
              <span>2 to 4 Players · Room Code</span>
              <Users
                className="h-5 w-5"
                style={{ color: 'var(--kb-card-friends-accent)' }}
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold">Challenge Friends</h2>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: 'var(--kb-card-friends-sub)' }}
            >
              Open a private 6-character room or enter a friend’s code to play the exact same 5
              items side by side.
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onNavigate('/friends')}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/30 bg-black/20 px-4 text-sm font-semibold hover:bg-black/35"
            >
              <span>Create or Join Room</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Quick Launcher */}
      <section className="mt-10">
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
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className="truncate font-display text-base font-bold text-ink group-hover:text-brand-text">
                      {meta.label}
                    </span>
                    <span className="font-urdu text-xs text-brand-text" dir="rtl">
                      {meta.urdu}
                    </span>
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
