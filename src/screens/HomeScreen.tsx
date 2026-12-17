import { ArrowRight, Calendar, Play, Trophy, Users, Zap } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { CategoryPhoto } from '../components/ProductVisual';
import { CATEGORY_META, QUESTION_BANK } from '../data/questions';
import type { DailyAttemptRecord } from '../services/storageService';
import { ALL_CATEGORIES, type ActiveGameSession, type Category, type GameHistoryEntry, type UserProfile } from '../types/game';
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DEC9] pb-6">
        <div>
          <p className="text-sm font-medium text-[#5A554C]">
            {user.isGuest ? 'Guest Session (Local Demo Mode)' : 'Signed In Player'} · {user.city}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1C2420] sm:text-4xl">
            Assalam-o-Alaikum, {user.displayName}
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <div>
            <div className="text-xs text-[#5A554C]">Games Played</div>
            <div className="font-mono-tabular text-xl font-bold text-[#1C2420]">
              {history.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#5A554C]">Personal Best</div>
            <div className="font-mono-tabular text-xl font-bold text-[#0B5D3B]">
              {bestScore.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Resume Active Game Banner if interrupted */}
      {activeSession && activeSession.phase !== 'FINISHED' && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D99B16] bg-[#FCF3DC] p-5">
          <div>
            <div className="text-xs font-semibold text-[#8E6206]">
              In-Progress Game Saved
            </div>
            <p className="mt-0.5 font-display text-lg font-bold text-[#1C2420]">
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
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-[#0B5D3B] px-5 text-sm font-semibold text-[#FAF6EE] hover:bg-[#08472D]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Resume Match</span>
          </button>
        </div>
      )}

      {/* Primary Mode Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Daily Challenge */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#5A554C]">
              <span>{formatReadableDate(todayKey)} (PKT)</span>
              <Calendar className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-[#1C2420]">Daily Challenge</h2>
            {dailyAttempt ? (
              <div className="mt-3 rounded-xl bg-[#E9F3EE] p-4">
                <div className="text-xs font-medium text-[#0B5D3B]">Completed Today</div>
                <div className="font-mono-tabular mt-1 text-2xl font-bold text-[#0B5D3B]">
                  {dailyAttempt.totalScore.toLocaleString()} / 5,000
                </div>
                <div className="mt-1 text-xs text-[#433F37]">
                  Cumulative error: {dailyAttempt.totalErrorPct.toFixed(1)}%
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-[#5A554C]">
                5 fixed items for everyone today. One attempt per day — lock in your best score.
              </p>
            )}
          </div>
          <div className="mt-6 flex items-center gap-3">
            {dailyAttempt ? (
              <button
                type="button"
                onClick={() => onNavigate('/daily')}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#0B5D3B] px-4 text-sm font-semibold text-[#0B5D3B] hover:bg-[#E9F3EE]"
              >
                <span>View Daily Board</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartDaily}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B5D3B] px-4 text-sm font-semibold text-[#FAF6EE] hover:bg-[#08472D]"
              >
                <span>Play Daily</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Play */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#5A554C]">
              <span>Unlimited Games</span>
              <Zap className="h-4 w-4 text-[#D99B16]" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-[#1C2420]">Quick Play</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5A554C]">
              Jump into 5 random items across all categories, or focus on groceries, food, tech,
              fashion, vehicles, or lifestyle.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onStartQuickCategory('All')}
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1C2420] px-4 text-sm font-semibold text-[#FAF6EE] hover:bg-[#0B5D3B]"
            >
              <span>Random Mix</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/quick-play')}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-[#D4CBB3] bg-[#FAF6EE] px-4 text-sm font-semibold text-[#1C2420] hover:border-[#0B5D3B]"
            >
              Pick Category
            </button>
          </div>
        </div>

        {/* Challenge Friends */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#5A554C]">
              <span>2 to 4 Players · Room Code</span>
              <Users className="h-4 w-4 text-[#B84A2E]" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-[#1C2420]">
              Challenge Friends
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5A554C]">
              Open a private 6-character room or enter a friend’s code to play the exact same 5
              items side by side.
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onNavigate('/friends')}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D4CBB3] bg-[#FAF6EE] px-4 text-sm font-semibold text-[#1C2420] hover:border-[#0B5D3B] hover:text-[#0B5D3B]"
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
          <h2 className="font-display text-2xl font-bold text-[#1C2420]">Jump into a category</h2>
          <button
            type="button"
            onClick={() => onNavigate('/leaderboard')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0B5D3B] hover:underline"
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
                className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-3.5 text-left transition-colors hover:border-[#0B5D3B]"
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#EFE7D4]">
                  <CategoryPhoto
                    category={category}
                    alt={category}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-[#5A554C]">
                    {count} items · {meta.sampleRange}
                  </div>
                  <div className="mt-0.5 truncate font-display text-base font-bold text-[#1C2420] group-hover:text-[#0B5D3B]">
                    {meta.label}
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#8E8677] group-hover:text-[#0B5D3B]"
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
