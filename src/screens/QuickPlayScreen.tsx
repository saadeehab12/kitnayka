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
          <p className="text-sm font-medium text-[#0B5D3B]">Quick Play</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1C2420] sm:text-4xl">
            Pick a category or shuffle all six
          </h1>
          <p className="mt-2 text-sm text-[#5A554C]">
            Unlimited 5-round matches with 20 seconds per item. Choose your comfort zone or test
            your full Pakistani bazaar awareness.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartQuickPlay(selected)}
          className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-[#0B5D3B] px-6 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#08472D] whitespace-nowrap"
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
              ? 'border-[#0B5D3B] bg-[#E9F3EE]/60'
              : 'border-[#E5DEC9] bg-[#FFFDF8] hover:border-[#0B5D3B]'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0B5D3B] text-[#FAF6EE]">
              <Shuffle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs text-[#5A554C]">
                {QUESTION_BANK.length} total items · All 6 categories
              </div>
              <h2 className="mt-0.5 font-display text-xl font-bold text-[#1C2420]">
                All Categories (Random Mix)
              </h2>
              <p className="text-sm text-[#5A554C]">
                5 random items drawn across groceries, food, tech, fashion, vehicles, and lifestyle.
              </p>
            </div>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[#0B5D3B] whitespace-nowrap">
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
                  ? 'border-[#0B5D3B] bg-[#E9F3EE]/50'
                  : 'border-[#E5DEC9] bg-[#FFFDF8] hover:border-[#0B5D3B]'
              }`}
            >
              <div className="h-36 w-full overflow-hidden bg-[#EFE7D4]">
                <CategoryPhoto
                  category={category}
                  alt={category}
                  className="h-full w-full"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-[#5A554C]">
                  <span>
                    {items.length} items · {meta.sampleRange}
                  </span>
                  <span className="font-urdu text-sm text-[#0B5D3B]" dir="rtl">
                    {meta.urdu}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[#1C2420]">{meta.label}</h3>
                <p className="mt-1 text-sm text-[#5A554C]">{meta.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[#E5DEC9] pt-3 text-xs font-semibold text-[#0B5D3B]">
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
                    className="underline hover:text-[#08472D]"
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
