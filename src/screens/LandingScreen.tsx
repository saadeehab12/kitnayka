import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Palette,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { HERO_BAZAAR_IMAGE } from '../components/CategoryAssets';
import type { AppRoute } from '../components/Navbar';
import { CategoryPhoto } from '../components/ProductVisual';
import { HeroThemeScenery, KitnayKaEmblem } from '../components/ThemeScenery';
import { CATEGORY_META, QUESTION_BANK } from '../data/questions';
import { ALL_CATEGORIES, type Category } from '../types/game';
import { SITE_THEMES, type SiteTheme } from '../utils/theme';

interface LandingScreenProps {
  theme: SiteTheme;
  onChangeTheme: (theme: SiteTheme) => void;
  onNavigate: (path: AppRoute) => void;
  onQuickStartCategory: (category: Category | 'All') => void;
  onStartDaily: () => void;
}

export function LandingScreen({
  theme,
  onChangeTheme,
  onNavigate,
  onQuickStartCategory,
  onStartDaily,
}: LandingScreenProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="bg-canvas">
      {/* Scenic Theme Hero Showcase */}
      <section className="mx-auto max-w-6xl px-4 pt-6 pb-10 sm:px-6 lg:pt-8 lg:pb-12">
        <div
          className="relative overflow-hidden rounded-3xl border p-6 sm:p-8 lg:p-10"
          style={{
            background: 'var(--kb-hero-surface)',
            borderColor: 'var(--kb-hero-border)',
          }}
        >
          <HeroThemeScenery theme={theme} />

          {/* Top Hero Bar: Descriptor + Instant Pakistani Theme Switcher */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-6">
            <p className="text-xs font-semibold tracking-wide text-brand-text sm:text-sm">
              Pakistani Price-Guessing Game · Rs. PKR
            </p>

            <div
              role="group"
              aria-label="Choose Pakistani Theme"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-bazaar bg-surface/90 p-1 backdrop-blur-sm"
            >
              <span className="inline-flex items-center gap-1 px-2 text-xs font-medium text-ink-muted">
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Theme:</span>
              </span>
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

          {/* Two-Column Hero Content */}
          <div className="relative z-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <KitnayKaEmblem theme={theme} />

              <h1
                className="mt-5 font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]"
                style={{ color: 'var(--kb-hero-ink)' }}
              >
                Guess the price. Beat your friends.
              </h1>

              <p
                dir="rtl"
                className="font-urdu mt-2 text-lg font-semibold text-brand-text sm:text-xl"
              >
                صحیح قیمت کا اندازہ لگائیں!
              </p>

              <p
                className="mt-3 max-w-xl text-base leading-relaxed sm:text-lg"
                style={{ color: 'var(--kb-hero-muted)' }}
              >
                From Quetta chai and 5kg basmati rice to PTA-approved smartphones and Atlas Honda
                bikes — test how well you know everyday prices across Pakistan.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/home')}
                  className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-contrast shadow-sm transition-colors hover:bg-brand-hover whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span>Play KitnayKa?</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onStartDaily}
                  className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-bazaar-strong bg-surface/95 px-5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand-text whitespace-nowrap"
                >
                  <Calendar className="h-4 w-4 text-brand-text" aria-hidden="true" />
                  <span>Today’s Daily Challenge</span>
                </button>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-bazaar/80 pt-5">
                <div>
                  <div
                    className="font-mono-tabular text-2xl font-bold"
                    style={{ color: 'var(--kb-hero-ink)' }}
                  >
                    {QUESTION_BANK.length}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--kb-hero-muted)' }}>
                    Curated PKR items
                  </div>
                </div>
                <div>
                  <div
                    className="font-mono-tabular text-2xl font-bold"
                    style={{ color: 'var(--kb-hero-ink)' }}
                  >
                    20s
                  </div>
                  <div className="text-xs" style={{ color: 'var(--kb-hero-muted)' }}>
                    Per round timer
                  </div>
                </div>
                <div>
                  <div className="font-mono-tabular text-2xl font-bold text-brand-text">
                    5,000
                  </div>
                  <div className="text-xs" style={{ color: 'var(--kb-hero-muted)' }}>
                    Max match score
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-64 overflow-hidden rounded-2xl border border-bazaar-strong bg-surface-soft shadow-md sm:h-80 lg:h-full lg:min-h-[380px]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_BAZAAR_IMAGE}
                    alt="Pakistani bazaar counter featuring brass chai kettle, spices, cotton fabric, and smartphone"
                    referrerPolicy="no-referrer"
                    decoding="async"
                    fetchPriority="high"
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
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-[#FAF6EE]">
                  <p className="text-xs font-medium text-[#FAD57E]">
                    5 Rounds · PKR Currency · Instant Price Reveal
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold sm:text-lg">
                    Everyday groceries, street food, tech, fashion, and rides.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Jewel-Toned Three Game Mode Cards (Inspired by all 3 Theme Cards) */}
          <div className="relative z-10 mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Daily Challenge */}
            <button
              type="button"
              onClick={() => onNavigate('/daily')}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/15 p-5 text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                background: 'var(--kb-card-daily)',
                color: 'var(--kb-card-daily-ink)',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className="text-xs font-medium"
                    style={{ color: 'var(--kb-card-daily-sub)' }}
                  >
                    5 questions · Today only
                  </span>
                  <h2 className="mt-1 font-display text-xl font-bold">
                    {theme === 'lahore-sandstone' ? 'Aaj Ka Challenge' : 'Daily Challenge'}
                  </h2>
                </div>
                <Calendar
                  className="h-6 w-6 shrink-0"
                  style={{ color: 'var(--kb-card-daily-accent)' }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                <span style={{ color: 'var(--kb-card-daily-sub)' }}>
                  Same 5 PKT items worldwide
                </span>
                <span
                  className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5"
                  style={{ color: 'var(--kb-card-daily-accent)' }}
                >
                  Play Now <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>

            {/* Quick Play */}
            <button
              type="button"
              onClick={() => onNavigate('/quick-play')}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/15 p-5 text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                background: 'var(--kb-card-quick)',
                color: 'var(--kb-card-quick-ink)',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className="text-xs font-medium"
                    style={{ color: 'var(--kb-card-quick-sub)' }}
                  >
                    5 random questions · Unlimited
                  </span>
                  <h2 className="mt-1 font-display text-xl font-bold">Quick Play</h2>
                </div>
                <Zap
                  className="h-6 w-6 shrink-0"
                  style={{ color: 'var(--kb-card-quick-accent)' }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                <span style={{ color: 'var(--kb-card-quick-sub)' }}>
                  Pick category or random mix
                </span>
                <span
                  className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5"
                  style={{ color: 'var(--kb-card-quick-accent)' }}
                >
                  Choose Category <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>

            {/* Challenge Friends */}
            <button
              type="button"
              onClick={() => onNavigate('/friends')}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/15 p-5 text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                background: 'var(--kb-card-friends)',
                color: 'var(--kb-card-friends-ink)',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className="text-xs font-medium"
                    style={{ color: 'var(--kb-card-friends-sub)' }}
                  >
                    Up to 4 players · 6-char code
                  </span>
                  <h2 className="mt-1 font-display text-xl font-bold">Challenge Friends</h2>
                </div>
                <Users
                  className="h-6 w-6 shrink-0"
                  style={{ color: 'var(--kb-card-friends-accent)' }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                <span style={{ color: 'var(--kb-card-friends-sub)' }}>
                  Live synced room scores
                </span>
                <span
                  className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5"
                  style={{ color: 'var(--kb-card-friends-accent)' }}
                >
                  Open Room <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Popular Categories Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Popular Pakistani market categories
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Click any category to launch a 5-round Quick Play game right away.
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

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                    <span>
                      {count} items · {meta.sampleRange}
                    </span>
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

      {/* Transparent Scoring Summary */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="rounded-2xl border border-bazaar bg-surface p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-sm font-medium text-brand-text">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                <span>Play. Guess. Win!</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink">
                Closest to the PKR price wins
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Five rounds, 20 seconds per item. Ties are broken automatically by the lowest
                cumulative percentage error across all rounds.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/leaderboard')}
                  className="cursor-pointer text-sm font-semibold text-brand-text hover:underline"
                >
                  View Leaderboards →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/how-to-play')}
                  className="cursor-pointer text-sm font-medium text-ink-muted hover:text-ink hover:underline"
                >
                  Read full rules
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
              {[
                { label: 'Exact Guess', pts: '1,000 pts' },
                { label: 'Up to 5% Error', pts: '850–975 pts' },
                { label: '5% – 15% Error', pts: '650–845 pts' },
                { label: '15% – 30% Error', pts: '400–645 pts' },
                { label: '30% – 80% Error', pts: '75–395 pts' },
                { label: 'Timeout (20s)', pts: '0 pts', icon: Clock },
              ].map((tier) => (
                <div key={tier.label} className="rounded-xl border border-bazaar bg-canvas p-3.5">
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
