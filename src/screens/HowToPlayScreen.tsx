import { ArrowRight, Calendar, Clock, Info, Trophy, Users, Zap } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';

interface HowToPlayScreenProps {
  onNavigate: (path: AppRoute) => void;
}

export function HowToPlayScreen({ onNavigate }: HowToPlayScreenProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="text-sm font-medium text-[#0B5D3B]">How to Play</p>
      <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1C2420] sm:text-4xl">
        Rules, Scoring & Tie-Breakers
      </h1>
      <p className="mt-2 text-base text-[#5A554C]">
        Every match is 5 rounds. Spot the item, read the exact specification, and enter your best
        PKR price estimate before the 20-second timer runs out.
      </p>

      {/* Round Flow */}
      <section className="mt-8 rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#1C2420]">
          <Clock className="h-5 w-5 text-[#0B5D3B]" aria-hidden="true" />
          <span>Round Flow</span>
        </h2>
        <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#433F37]">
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
      <section className="mt-6 rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#1C2420]">
          <Trophy className="h-5 w-5 text-[#D99B16]" aria-hidden="true" />
          <span>Scoring Table (Max 5,000 Points)</span>
        </h2>
        <p className="mt-2 text-sm text-[#5A554C]">
          Percentage error is calculated as{' '}
          <code className="font-mono rounded bg-[#FAF6EE] px-1.5 py-0.5 text-xs text-[#1C2420]">
            |guess − actualPrice| / actualPrice × 100
          </code>
          .
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5DEC9] text-xs text-[#5A554C]">
                <th className="py-2 pr-4 font-medium">Accuracy Tier</th>
                <th className="py-2 pr-4 font-medium">Condition</th>
                <th className="py-2 font-medium text-right">Points Awarded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9D8]">
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#0B5D3B]">Exact Guess</td>
                <td className="py-3 pr-4 text-[#5A554C]">0% error (exact PKR match)</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-[#0B5D3B]">
                  1,000 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#1C2420]">Razor Sharp</td>
                <td className="py-3 pr-4 text-[#5A554C]">Error up to 5%</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-[#1C2420]">
                  800 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#1C2420]">Solid Instinct</td>
                <td className="py-3 pr-4 text-[#5A554C]">Error above 5% and up to 10%</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-[#1C2420]">
                  600 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#1C2420]">Close Range</td>
                <td className="py-3 pr-4 text-[#5A554C]">Error above 10% and up to 20%</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-[#1C2420]">
                  400 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#1C2420]">On the Board</td>
                <td className="py-3 pr-4 text-[#5A554C]">Error above 20%</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-[#1C2420]">
                  100 pts
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#B84A2E]">Timeout</td>
                <td className="py-3 pr-4 text-[#5A554C]">20-second clock reaches 0</td>
                <td className="font-mono-tabular py-3 text-right font-bold text-[#B84A2E]">
                  0 pts
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-[#5A554C]">
          <strong>Tie-Breaker:</strong> When two players have the same total score, the player with
          the lowest cumulative percentage error across all 5 rounds ranks higher (timeouts add 100%
          to cumulative error).
        </p>
      </section>

      {/* Modes & Data Transparency */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-5">
          <Calendar className="h-5 w-5 text-[#0B5D3B]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-bold text-[#1C2420]">Daily Challenge</h3>
          <p className="mt-1 text-sm text-[#5A554C]">
            5 fixed items daily (resets midnight PKT). One completed attempt per account per day.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-5">
          <Zap className="h-5 w-5 text-[#D99B16]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-bold text-[#1C2420]">Quick Play</h3>
          <p className="mt-1 text-sm text-[#5A554C]">
            Unlimited 5-round matches by category or full random mix.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-5">
          <Users className="h-5 w-5 text-[#B84A2E]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-bold text-[#1C2420]">Challenge Friends</h3>
          <p className="mt-1 text-sm text-[#5A554C]">
            6-character private rooms for up to 4 players with shared items and live standings.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[#E5DEC9] bg-[#FAF6EE] p-4 text-xs leading-relaxed text-[#5A554C]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5D3B]" aria-hidden="true" />
        <span>
          <strong>Demo Reference Prices Note:</strong> All 66 product prices in KitnayKa? are
          curated demo snapshots for gameplay entertainment and are clearly labeled as demo data —
          they should not be treated as live verified retail quotes.
        </span>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/quick-play')}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#0B5D3B] px-5 text-sm font-semibold text-[#FAF6EE] hover:bg-[#08472D]"
        >
          <span>Play Quick Match</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/daily')}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#D4CBB3] bg-[#FFFDF8] px-5 text-sm font-semibold text-[#1C2420] hover:border-[#0B5D3B]"
        >
          <span>Daily Challenge</span>
        </button>
      </div>
    </div>
  );
}
