import { useState } from 'react';
import { ArrowRight, Calendar, Clock, Trophy, Users, Zap } from 'lucide-react';
import { HERO_BAZAAR_IMAGE } from '../components/CategoryAssets';
import type { AppRoute } from '../components/Navbar';
import { CategoryPhoto } from '../components/ProductVisual';
import { CATEGORY_META, QUESTION_BANK } from '../data/questions';
import { ALL_CATEGORIES, type Category } from '../types/game';

interface LandingScreenProps {
  onNavigate: (path: AppRoute) => void;
  onQuickStartCategory: (category: Category | 'All') => void;
  onStartDaily: () => void;
}

export function LandingScreen({
  onNavigate,
  onQuickStartCategory,
  onStartDaily,
}: LandingScreenProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="bg-canvas">
      {/* Hero Split */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="flex items-center gap-3 text-sm font-medium text-brand-text">
              <span>Pakistani Price-Guessing Game</span>
              <span aria-hidden="true">·</span>
              <span className="font-urdu text-base" dir="rtl">
                کتنے کا؟
              </span>
            </div>

            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              Guess the price. Beat your friends.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              From a cup of Quetta chai and 5kg basmati rice to PTA-approved smartphones and
              Atlas Honda motorcycles — test how well you know everyday prices across Pakistan
              in PKR.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/home')}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-contrast transition-colors hover:bg-brand-hover whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span>Play KitnayKa?</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onStartDaily}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-bazaar-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand-text whitespace-nowrap"
              >
                <Calendar className="h-4 w-4 text-brand-text" aria-hidden="true" />
                <span>Today’s Daily Challenge</span>
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-bazaar pt-6">
              <div>
                <div className="font-mono-tabular text-2xl font-bold text-ink">
                  {QUESTION_BANK.length}
                </div>
                <div className="text-xs text-ink-muted">Curated PKR items</div>
              </div>
              <div>
                <div className="font-mono-tabular text-2xl font-bold text-ink">20s</div>
                <div className="text-xs text-ink-muted">Per round timer</div>
              </div>
              <div>
                <div className="font-mono-tabular text-2xl font-bold text-brand-text">5,000</div>
                <div className="text-xs text-ink-muted">Max match score</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 overflow-hidden rounded-2xl border border-bazaar bg-surface-soft sm:h-96 lg:h-full lg:min-h-[420px]">
              {!heroImgFailed ? (
                <img
                  src={HERO_BAZAAR_IMAGE}
                  alt="Contemporary Pakistani bazaar counter with brass chai kettle, spices, cotton fabric, and smartphone"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <span className="font-urdu text-4xl text-brand-text" dir="rtl">
                    کتنے کا؟
                  </span>
                  <p className="mt-2 font-display text-xl font-bold text-ink">
                    Digital Bazaar
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-[#FAF6EE]">
                <p className="text-xs font-medium text-[#FCF3DC]">
                  5 Rounds · PKR Currency · Instant Price Reveal
                </p>
                <p className="mt-0.5 font-display text-lg font-semibold">
                  Everyday groceries, street food, tech, fashion, and rides.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Game Modes */}
      <section className="border-t border-bazaar bg-canvas-alt py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Three ways to test your bazaar instinct
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Play solo for a personal best, compete on the Daily Challenge, or open a 4-player room.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/how-to-play')}
              className="cursor-pointer text-sm font-semibold text-brand-text hover:underline whitespace-nowrap"
            >
              Read scoring rules →
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6">
              <div>
                <div className="flex items-center justify-between">
                  <Calendar className="h-6 w-6 text-brand-text" aria-hidden="true" />
                  <span className="text-xs font-medium text-ink-muted">1 Attempt / Day</span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-ink">
                  Daily Challenge
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Five fixed items selected each calendar day in Pakistan Standard Time. Everyone plays
                  the exact same set and ranks on the daily board.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/daily')}
                className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-brand px-4 text-sm font-semibold text-brand-text transition-colors hover:bg-brand hover:text-brand-contrast"
              >
                Open Daily Challenge
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6">
              <div>
                <div className="flex items-center justify-between">
                  <Zap className="h-6 w-6 text-mustard" aria-hidden="true" />
                  <span className="text-xs font-medium text-ink-muted">Unlimited Runs</span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-ink">Quick Play</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Pick a single category like Food & Restaurants or Vehicles, or mix all six
                  categories for five rapid rounds.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/quick-play')}
                className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-brand-contrast transition-colors hover:bg-brand-hover"
              >
                Choose Category
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6">
              <div>
                <div className="flex items-center justify-between">
                  <Users className="h-6 w-6 text-terracotta" aria-hidden="true" />
                  <span className="text-xs font-medium text-ink-muted">Up to 4 Players</span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-ink">
                  Challenge Friends
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Create a private 6-character room code, share it with friends, play identical items,
                  and compare final scores with cumulative error tie-breakers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/friends')}
                className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-bazaar-strong bg-canvas px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand-text"
              >
                Create or Join Room
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Six Categories Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Explore six Pakistani market categories
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Click any category to jump straight into a 5-round Quick Play game.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onQuickStartCategory('All')}
            className="cursor-pointer text-sm font-semibold text-brand-text hover:underline whitespace-nowrap"
          >
            Play random mix →
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            const count = QUESTION_BANK.filter((q) => q.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onQuickStartCategory(category)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-bazaar bg-surface text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-brand"
              >
                <div className="h-40 w-full overflow-hidden bg-surface-soft">
                  <CategoryPhoto
                    category={category}
                    alt={`${category} showcase`}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>{count} items · {meta.sampleRange}</span>
                    <span className="font-urdu text-sm text-brand-text" dir="rtl">
                      {meta.urdu}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-ink group-hover:text-brand-text">
                    {meta.label}
                  </h3>
                  <p className="mt-1 text-sm text-ink-muted">{meta.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Scoring Summary Strip */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="rounded-2xl border border-bazaar bg-surface p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-sm font-medium text-brand-text">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                <span>Transparent Scoring</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink">
                Closest to the PKR price wins
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Each match is 5 rounds with 20 seconds per item. Ties are broken by the lowest
                cumulative percentage error across all rounds.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
              {[
                { label: 'Exact Guess', pts: '1,000 pts' },
                { label: 'Up to 5% Error', pts: '800 pts' },
                { label: '5% – 10% Error', pts: '600 pts' },
                { label: '10% – 20% Error', pts: '400 pts' },
                { label: 'Over 20% Error', pts: '100 pts' },
                { label: 'Timeout (20s)', pts: '0 pts', icon: Clock },
              ].map((tier) => (
                <div key={tier.label} className="rounded-xl bg-canvas p-3.5">
                  <div className="text-xs text-ink-muted">{tier.label}</div>
                  <div className="font-mono-tabular mt-1 text-base font-bold text-ink">
                    {tier.pts}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
