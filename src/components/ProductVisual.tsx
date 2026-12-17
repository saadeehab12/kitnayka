import { useState } from 'react';
import {
  BatteryCharging,
  Bike,
  Car,
  Coffee,
  Cpu,
  CupSoda,
  Droplets,
  Fan,
  Flame,
  Fuel,
  Headphones,
  Laptop,
  Package,
  Pizza,
  Router,
  Shirt,
  ShoppingBag,
  Smartphone,
  Speaker,
  Sun,
  Tv,
  Utensils,
  Watch,
  Zap,
} from 'lucide-react';
import type { Category, IllustrationType, Question } from '../types/game';
import { CATEGORY_IMAGES } from './CategoryAssets';

interface CategoryPhotoProps {
  category: Category;
  alt: string;
  className?: string;
}

export function CategoryPhoto({ category, alt, className = '' }: CategoryPhotoProps) {
  const [failed, setFailed] = useState(false);
  const src = CATEGORY_IMAGES[category];

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-surface-soft text-brand-text ${className}`}
      >
        <ShoppingBag className="h-8 w-8 opacity-60" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      loading="lazy"
      className={`object-cover ${className}`}
    />
  );
}

function ProductArtSvg({ type }: { type: IllustrationType }) {
  const stroke = 'var(--kb-brand-text)';
  const accent = 'var(--kb-mustard)';
  const warm = 'var(--kb-terracotta)';
  const fillCard = 'var(--kb-surface)';
  const fillSoft = 'var(--kb-brand-soft)';

  switch (type) {
    case 'tea':
    case 'chai-cup':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" fill="none" aria-hidden="true">
          <rect x="26" y="42" width="56" height="44" rx="10" fill={fillCard} stroke={stroke} strokeWidth="3.5" />
          <path d="M82 52H93C99 52 103 56 103 62C103 68 99 72 93 72H82" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M18 92H92" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M44 24C44 28 40 31 44 35M58 21C58 25 54 28 58 32" stroke={warm} strokeWidth="2.8" strokeLinecap="round" />
          <rect x="36" y="55" width="36" height="16" rx="4" fill={fillSoft} />
        </svg>
      );
    case 'biryani':
    case 'karahi':
    case 'nihari':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" fill="none" aria-hidden="true">
          <path d="M22 58C22 79 39 92 60 92C81 92 98 79 98 58H22Z" fill={fillCard} stroke={stroke} strokeWidth="3.5" />
          <path d="M14 58H106" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M14 52C14 48 18 46 22 48M106 52C106 48 102 46 98 48" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="60" cy="54" rx="30" ry="7" fill="var(--kb-mustard-soft)" stroke={accent} strokeWidth="2.5" />
          <path d="M46 31C46 35 42 38 46 42M62 27C62 31 58 34 62 38M76 32C76 36 72 39 76 43" stroke={warm} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'smartphone':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" fill="none" aria-hidden="true">
          <rect x="36" y="16" width="48" height="88" rx="9" fill={fillCard} stroke={stroke} strokeWidth="3.5" />
          <rect x="42" y="26" width="36" height="62" rx="4" fill={fillSoft} />
          <circle cx="60" cy="95" r="2.5" fill={accent} />
          <path d="M52 21H68" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" fill="none" aria-hidden="true">
          <rect x="22" y="26" width="76" height="50" rx="6" fill={fillCard} stroke={stroke} strokeWidth="3.5" />
          <rect x="28" y="32" width="64" height="38" rx="2" fill={fillSoft} />
          <path d="M14 82H106L100 92H20L14 82Z" fill="var(--kb-mustard-soft)" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
    case 'motorcycle':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" fill="none" aria-hidden="true">
          <circle cx="30" cy="80" r="16" fill={fillCard} stroke={stroke} strokeWidth="3.5" />
          <circle cx="90" cy="80" r="16" fill={fillCard} stroke={stroke} strokeWidth="3.5" />
          <path d="M30 80L48 56H74L90 80M48 56L40 42H54M74 56L68 38H80" stroke={warm} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="46" y="47" width="22" height="9" rx="4" fill={accent} />
        </svg>
      );
    case 'hatchback':
    case 'sedan':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" fill="none" aria-hidden="true">
          <path d="M20 72L28 48C30 43 35 40 41 40H74C81 40 87 44 90 50L98 64C102 65 104 68 104 72V82H18V72H20Z" fill={fillCard} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="36" cy="84" r="10" fill="var(--kb-mustard-soft)" stroke={stroke} strokeWidth="3.5" />
          <circle cx="86" cy="84" r="10" fill="var(--kb-mustard-soft)" stroke={stroke} strokeWidth="3.5" />
          <path d="M38 46H74L84 60H32L38 46Z" fill={fillSoft} />
        </svg>
      );
    case 'kurta':
    case 'lawn':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" fill="none" aria-hidden="true">
          <path d="M40 24L22 36L28 54L38 48V96H82V48L92 54L98 36L80 24C75 30 68 33 60 33C52 33 45 30 40 24Z" fill={fillCard} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M60 33V58" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <rect x="52" y="34" width="16" height="22" rx="2" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'cricket':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" fill="none" aria-hidden="true">
          <path d="M74 22L88 36L48 92L32 78L74 22Z" fill="var(--kb-mustard-soft)" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M81 29L96 14" stroke={accent} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="86" cy="84" r="12" fill={warm} stroke={stroke} strokeWidth="3" />
        </svg>
      );
    default: {
      const IconMap: Partial<Record<IllustrationType, typeof Package>> = {
        rice: Package,
        oil: Droplets,
        flour: ShoppingBag,
        milk: CupSoda,
        spices: Flame,
        sugar: Package,
        biscuits: Package,
        mango: Sun,
        ghee: Droplets,
        water: CupSoda,
        burger: Utensils,
        naan: Utensils,
        samosa: Utensils,
        lassi: CupSoda,
        shawarma: Utensils,
        pizza: Pizza,
        kulfi: CupSoda,
        earbuds: Headphones,
        powerbank: BatteryCharging,
        router: Router,
        smartwatch: Watch,
        usb: Cpu,
        tv: Tv,
        speaker: Speaker,
        chappal: ShoppingBag,
        shawl: Shirt,
        sneakers: ShoppingBag,
        bag: ShoppingBag,
        sunglasses: ShoppingBag,
        watch: Watch,
        rickshaw: Bike,
        helmet: Bike,
        tyre: Car,
        fuel: Fuel,
        battery: Zap,
        solar: Sun,
        ups: Zap,
        fan: Fan,
        perfume: Droplets,
        iron: Zap,
        'prayer-mat': ShoppingBag,
        thermos: Coffee,
        gym: Zap,
      };
      const Icon = IconMap[type] ?? Package;
      return (
        <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-bazaar bg-surface text-brand-text">
          <Icon className="h-11 w-11 stroke-[1.75]" aria-hidden="true" />
        </div>
      );
    }
  }
}

interface ProductVisualProps {
  question: Question;
}

export function ProductVisual({ question }: ProductVisualProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-bazaar bg-canvas-alt">
      <div className="grid grid-cols-1 items-center sm:grid-cols-[180px_1fr]">
        <div className="relative flex h-44 items-center justify-center overflow-hidden bg-canvas p-4 sm:h-48">
          <CategoryPhoto
            category={question.category}
            alt={`${question.category} market backdrop`}
            className="absolute inset-0 h-full w-full opacity-15"
          />
          <div className="relative z-10 flex flex-col items-center">
            <ProductArtSvg type={question.illustrationType} />
          </div>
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
