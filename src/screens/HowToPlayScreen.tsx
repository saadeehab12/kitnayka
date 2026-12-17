import { ArrowRight, Calendar, Clock, Info, Trophy, Users, Zap } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';

interface HowToPlayScreenProps {
  onNavigate: (path: AppRoute) => void;
}

export function HowToPlayScreen({ onNavigate }: HowToPlayScreenProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="text-sm font-medium text-brand-text">How to Play</p>
      <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        Rules, Scoring & Tie-Breakers
      </h1>
      <p className="mt-2 text-base text-ink-muted">
        Every match is 5 rounds. Spot the item, read the exact specification, and enter your best
        PKR price estimate before the 20-second timer runs out.
      </p>

      {/* Round Flow */}
      <section className="mt-8 rounded-2xl border border-bazaar bg-surface p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
          <Clock className="h-5 w-5 text-brand-text" aria-hidden="true" />
          <span>Round Flow</span>
        </h2>
        <ol className="mt-4 space-y-3 text-sm leading-relaxed text-ink-subtle">
          <li>
            <strong>1. Inspect the item:</strong> Check the product name, brand, exact size or
            model specification, and city/region context.
          </li>
          <li>
            <strong>2. Submit one PKR guess in 20 seconds:</strong> Enter a positive whole rupee
            amount (no zero or negative guesses). You get one submission per round.
          </li>
          <li>
            <strong>3. Instant reveal:</strong> Immediately see the reference price, your exact
            percentage error, and points earned before advancing to the next round.
          </li>
          <li>
            <strong>4. Refresh protection:</strong> If you accidentally refresh mid-match, your
            active rounds, scores, and countdown deadline are preserved automatically.
          </li>
        </ol>
      </section>

      {/* Exact Scoring Tiers */}
      <section className="mt-6 rounded-2xl border border-bazaar bg-surface p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
          <Trophy className="h-5 w-5 text-mustard" aria-hidden="true" />
          <span>Scoring Table (Max 5,000 Points)</span>
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Percentage error is calculated as{' '}
          <code className="font-mono rounded bg-canvas px-1.5 py-0.5 text-xs text-ink">
            |guess − actualPrice| / actualPrice × 100
          </code>
          .
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-bazaar text-xs text-ink-muted">
                <th className="py-2 pr-4 font-medium">Accuracy Tier</th>
                <th className="py-2 pr-4 font-medium">Condition</th>
                <th className="py-2 font-medium text-right">Points Awarded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bazaar/60">
              <tr>
                <td className="py-3 pr-4 font-semibold text-brand-text">Exact Guess</td>
                <td className="py-3 pr-4 text-ink-muted">0% error (exact PKR match)</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-brand-text">
                  1,000 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink">Razor Sharp</td>
                <td className="py-3 pr-4 text-ink-muted">Up to 5% error</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-ink">
                  850 – 975 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink">Sharp Instinct</td>
                <td className="py-3 pr-4 text-ink-muted">Above 5% up to 15% error</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-ink">
                  650 – 845 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink">Good Estimate</td>
                <td className="py-3 pr-4 text-ink-muted">Above 15% up to 30% error</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-ink">
                  400 – 645 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink">In the Ballpark</td>
                <td className="py-3 pr-4 text-ink-muted">Above 30% up to 50% error</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-ink">
                  200 – 395 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-ink">Fair Shot / Way Off</td>
                <td className="py-3 pr-4 text-ink-muted">50%–80% error (75–195 pts) · &gt;80% (25 pts)</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-ink">
                  25 – 195 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-terracotta">Timeout</td>
                <td className="py-3 pr-4 text-ink-muted">20-second clock reaches 0</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-terracotta">
                  0 pts
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-ink-muted">
          <strong>Tie-Breaker:</strong> When two players have the same total score, the player with
          the lowest cumulative percentage error across all 5 rounds ranks higher (timeouts add 100%
          to cumulative error).
        </p>
      </section>

      {/* Modes & Data Transparency */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-bazaar bg-surface p-5">
          <Calendar className="h-5 w-5 text-brand-text" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-bold text-ink">Daily Challenge</h3>
          <p className="mt-1 text-sm text-ink-muted">
            5 fixed items daily (resets midnight PKT). One completed attempt per account per day.
          </p>
        </div>
        <div className="rounded-2xl border border-bazaar bg-surface p-5">
          <Zap className="h-5 w-5 text-mustard" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-bold text-ink">Quick Play</h3>
          <p className="mt-1 text-sm text-ink-muted">
            Unlimited 5-round matches by category or full random mix.
          </p>
        </div>
        <div className="rounded-2xl border border-bazaar bg-surface p-5">
          <Users className="h-5 w-5 text-terracotta" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-bold text-ink">Challenge Friends</h3>
          <p className="mt-1 text-sm text-ink-muted">
            6-character private rooms for up to 4 players with shared items and live standings.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-bazaar bg-canvas p-4 text-xs leading-relaxed text-ink-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-text" aria-hidden="true" />
        <span>
          <strong>Demo Reference Prices Note:</strong> All product prices in KitnayKa? are curated
          demo snapshots for gameplay entertainment and are clearly labeled as demo data — they
          should not be treated as live verified retail quotes.
        </span>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/quick-play')}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-contrast hover:bg-brand-hover"
        >
          <span>Play Quick Match</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/daily')}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-bazaar-strong bg-surface px-5 text-sm font-semibold text-ink hover:border-brand"
        >
          <span>Daily Challenge</span>
        </button>
      </div>
    </div>
  );
}
