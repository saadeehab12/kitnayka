import { useState } from 'react';
import { ArrowRight, Shuffle } from 'lucide-react';
import { CategoryPhoto } from '../components/ProductVisual';
import { CATEGORY_META, QUESTION_BANK } from '../data/questions';
import { ALL_CATEGORIES, type CategorySelection } from '../types/game';

interface QuickPlayScreenProps {
  onStartQuickPlay: (category: CategorySelection) => void;
}

export function QuickPlayScreen({ onStartQuickPlay }: QuickPlayScreenProps) {
  const [selected, setSelected] = useState<CategorySelection>('All');

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand-text">Quick Play</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Pick a category or shuffle all six
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Unlimited 5-round matches with 20 seconds per item. Choose your comfort zone or test
            your full Pakistani bazaar awareness.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartQuickPlay(selected)}
          className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-contrast transition-colors hover:bg-brand-hover whitespace-nowrap"
        >
          <span>Start {selected === 'All' ? 'Random Mix' : selected}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* All Categories Option */}
      <div className="mt-8">
        <button
          type="button"
          onClick={() => setSelected('All')}
          className={`flex w-full cursor-pointer flex-col justify-between gap-4 rounded-2xl border p-5 text-left transition-colors sm:flex-row sm:items-center ${
            selected === 'All'
              ? 'border-brand bg-brand-soft/60'
              : 'border-bazaar bg-surface hover:border-brand'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-contrast">
              <Shuffle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs text-ink-muted">
                {QUESTION_BANK.length} total items · All 6 categories
              </div>
              <h2 className="mt-0.5 font-display text-xl font-bold text-ink">
                All Categories (Random Mix)
              </h2>
              <p className="text-sm text-ink-muted">
                5 random items drawn across groceries, food, tech, fashion, vehicles, and lifestyle.
              </p>
            </div>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-brand-text whitespace-nowrap">
            {selected === 'All' ? 'Selected' : 'Select'}
          </span>
        </button>
      </div>

      {/* Individual Categories Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category];
          const items = QUESTION_BANK.filter((q) => q.category === category);
          const isSelected = selected === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelected(category)}
              className={`cursor-pointer overflow-hidden rounded-2xl border text-left transition-colors ${
                isSelected
                  ? 'border-brand bg-brand-soft/50'
                  : 'border-bazaar bg-surface hover:border-brand'
              }`}
            >
              <div className="h-36 w-full overflow-hidden bg-surface-soft">
                <CategoryPhoto
                  category={category}
                  alt={category}
                  className="h-full w-full"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>
                    {items.length} items · {meta.sampleRange}
                  </span>
                  <span className="font-urdu text-sm text-brand-text" dir="rtl">
                    {meta.urdu}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-ink">{meta.label}</h3>
                <p className="mt-1 text-sm text-ink-muted">{meta.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-bazaar pt-3 text-xs font-semibold text-brand-text">
                  <span>{isSelected ? 'Selected' : 'Choose category'}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartQuickPlay(category);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        onStartQuickPlay(category);
                      }
                    }}
                    className="underline hover:opacity-80"
                  >
                    Play now →
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
