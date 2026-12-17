export const ROUND_DURATION_SECONDS = 20;
export const ROUNDS_PER_GAME = 5;
export const MAX_SCORE_PER_ROUND = 1000;
export const MAX_TOTAL_SCORE = ROUNDS_PER_GAME * MAX_SCORE_PER_ROUND;

export type ScoreTier = 'exact' | 'great' | 'good' | 'fair' | 'far' | 'timeout';

export interface ScoreEvaluation {
  points: number;
  errorPct: number | null;
  tieBreakerErrorPct: number;
  tier: ScoreTier;
  tierLabel: string;
  feedbackNote: string;
}

/**
 * Computes percentage error using:
 * abs(guess - actualPrice) / actualPrice * 100
 */
export function calculatePercentageError(guess: number, actualPrice: number): number {
  if (actualPrice <= 0) return 100;
  return (Math.abs(guess - actualPrice) / actualPrice) * 100;
}

/**
 * Exact KitnayKa? scoring tiers:
 * - Exact guess (guess === actualPrice): 1,000 points
 * - Error up to 5%: 800 points
 * - Error above 5% and up to 10%: 600 points
 * - Error above 10% and up to 20%: 400 points
 * - Error above 20%: 100 points
 * - Timeout: 0 points (adds 100% to tie-breaker error so timeouts never beat valid guesses)
 */
export function evaluateRoundGuess(
  guess: number | null,
  actualPrice: number,
  timedOut: boolean,
): ScoreEvaluation {
  if (timedOut || guess === null || !Number.isFinite(guess) || guess <= 0) {
    return {
      points: 0,
      errorPct: null,
      tieBreakerErrorPct: 100,
      tier: 'timeout',
      tierLabel: 'Time Up',
      feedbackNote: 'No guess submitted before the 20-second clock expired.',
    };
  }

  if (guess === actualPrice) {
    return {
      points: 1000,
      errorPct: 0,
      tieBreakerErrorPct: 0,
      tier: 'exact',
      tierLabel: 'Exact Price!',
      feedbackNote: 'Spot on to the rupee. Maximum 1,000 points awarded.',
    };
  }

  const errorPct = calculatePercentageError(guess, actualPrice);
  const direction = guess > actualPrice ? 'over' : 'under';

  if (errorPct <= 5) {
    return {
      points: 800,
      errorPct,
      tieBreakerErrorPct: errorPct,
      tier: 'great',
      tierLabel: 'Within 5%',
      feedbackNote: `Razor-sharp instinct — just ${errorPct.toFixed(1)}% ${direction}.`,
    };
  }

  if (errorPct <= 10) {
    return {
      points: 600,
      errorPct,
      tieBreakerErrorPct: errorPct,
      tier: 'good',
      tierLabel: 'Within 10%',
      feedbackNote: `Solid bazaar sense — ${errorPct.toFixed(1)}% ${direction} the reference price.`,
    };
  }

  if (errorPct <= 20) {
    return {
      points: 400,
      errorPct,
      tieBreakerErrorPct: errorPct,
      tier: 'fair',
      tierLabel: 'Within 20%',
      feedbackNote: `Close range — ${errorPct.toFixed(1)}% ${direction}.`,
    };
  }

  return {
    points: 100,
    errorPct,
    tieBreakerErrorPct: errorPct,
    tier: 'far',
    tierLabel: 'Over 20% Off',
    feedbackNote: `Off the mark by ${errorPct.toFixed(1)}% ${direction} — 100 participation points.`,
  };
}

export interface GuessValidationResult {
  valid: boolean;
  value?: number;
  error?: string;
}

export function validateGuessInput(raw: string): GuessValidationResult {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) {
    return { valid: false, error: 'Enter a price in PKR before submitting.' };
  }
  if (!/^\d+(\.\d+)?$/.test(cleaned)) {
    return { valid: false, error: 'Use numbers only (no letters or symbols).' };
  }
  const parsed = Math.round(Number(cleaned));
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return { valid: false, error: 'Price must be greater than Rs. 0.' };
  }
  if (parsed > 10_000_000_000) {
    return { valid: false, error: 'Enter a realistic Pakistani retail price.' };
  }
  return { valid: true, value: parsed };
}

export function formatPkr(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function formatErrorPct(errorPct: number | null): string {
  if (errorPct === null) return 'Timeout';
  return `${errorPct.toFixed(1)}%`;
}

/**
 * Returns YYYY-MM-DD in Asia/Karachi timezone (PKT, UTC+5)
 * so Daily Challenge resets cleanly at midnight Pakistan Standard Time.
 */
export function getKarachiDateKey(date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
  } catch {
    const utcMs = date.getTime() + 5 * 60 * 60 * 1000;
    return new Date(utcMs).toISOString().slice(0, 10);
  }
}

export function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

// =========================================================================
// Gentle Web Audio API feedback (respects mute preference)
// =========================================================================
const MUTE_KEY = 'kitnayka_sound_muted_v1';
let audioCtx: AudioContext | null = null;

export function isSoundMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function playGameTone(
  kind: 'exact' | 'good' | 'far' | 'timeout' | 'tick' | 'finish',
): void {
  if (isSoundMuted()) return;
  if (typeof window === 'undefined') return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;

  try {
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    const now = audioCtx.currentTime;

    const playNote = (freq: number, startOffset: number, duration: number, gainVal = 0.06) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    switch (kind) {
      case 'exact':
        playNote(587.33, 0, 0.14);
        playNote(783.99, 0.09, 0.16);
        playNote(1046.5, 0.18, 0.28);
        break;
      case 'good':
        playNote(523.25, 0, 0.12);
        playNote(659.25, 0.09, 0.2);
        break;
      case 'far':
        playNote(392.0, 0, 0.16, 0.04);
        break;
      case 'timeout':
        playNote(261.63, 0, 0.18, 0.05);
        playNote(220.0, 0.14, 0.24, 0.05);
        break;
      case 'tick':
        playNote(880, 0, 0.04, 0.02);
        break;
      case 'finish':
        playNote(523.25, 0, 0.14);
        playNote(659.25, 0.1, 0.14);
        playNote(783.99, 0.2, 0.16);
        playNote(1046.5, 0.32, 0.34);
        break;
    }
  } catch {
    // Ignore audio context autoplay errors
  }
}
