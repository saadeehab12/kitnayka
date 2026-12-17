import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import type { Category, Question } from '../types/game';
import { CATEGORY_IMAGES } from './CategoryAssets';

interface CategoryPhotoProps {
  category: Category;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function CategoryPhoto({
  category,
  alt,
  className = '',
  priority = false,
}: CategoryPhotoProps) {
  const [failed, setFailed] = useState(false);
  const src = CATEGORY_IMAGES[category];

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-surface-soft text-brand-text ${className}`}
      >
        <ShoppingBag className="h-8 w-8 opacity-65" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={`object-cover ${className}`}
    />
  );
}

interface ProductVisualProps {
  question: Question;
}

export function ProductVisual({ question }: ProductVisualProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-bazaar bg-surface shadow-sm">
      <div className="grid grid-cols-1 items-stretch sm:grid-cols-[240px_1fr]">
        <div className="relative h-52 w-full overflow-hidden bg-surface-soft sm:h-auto sm:min-h-[210px]">
          <CategoryPhoto
            category={question.category}
            alt={`${question.name} — ${question.category}`}
            priority
            className="h-full w-full"
          />
        </div>

        <div className="flex flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-ink-muted">
              <span>{question.category}</span>
              <span aria-hidden="true">·</span>
              <span>{question.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>{question.region}</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {question.name}
            </h2>
            {question.urduLabel && (
              <p className="font-urdu mt-1 text-base text-brand-text" dir="rtl">
                {question.urduLabel}
              </p>
            )}
          </div>
          <div className="mt-4 space-y-1.5 border-t border-bazaar pt-3 text-sm text-ink-subtle">
            <p>
              <span className="font-semibold text-ink">Brand:</span> {question.brand}
            </p>
            <p>
              <span className="font-semibold text-ink">Spec:</span> {question.spec}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
