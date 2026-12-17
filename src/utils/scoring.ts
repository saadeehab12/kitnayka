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

function interpolateScore(
  errorPct: number,
  minErr: number,
  maxErr: number,
  highPts: number,
  lowPts: number,
): number {
  const ratio = Math.max(0, Math.min(1, (errorPct - minErr) / (maxErr - minErr)));
  return Math.round(highPts - ratio * (highPts - lowPts));
}

/**
 * Calibrated KitnayKa? proximity scoring (max 1,000 pts per round):
 * - Exact guess (0% error): 1,000 points
 * - Up to 5% error: 850 – 975 points
 * - 5% – 15% error: 650 – 845 points
 * - 15% – 30% error: 400 – 645 points
 * - 30% – 50% error: 200 – 395 points
 * - 50% – 80% error: 75 – 195 points
 * - Over 80% error: 25 points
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
      points: interpolateScore(errorPct, 0, 5, 975, 850),
      errorPct,
      tieBreakerErrorPct: errorPct,
      tier: 'great',
      tierLabel: 'Razor Sharp',
      feedbackNote: `Outstanding market instinct — just ${errorPct.toFixed(1)}% ${direction}.`,
    };
  }

  if (errorPct <= 15) {
    return {
      points: interpolateScore(errorPct, 5, 15, 845, 650),
      errorPct,
      tieBreakerErrorPct: errorPct,
      tier: 'good',
      tierLabel: 'Sharp Instinct',
      feedbackNote: `Strong estimate — ${errorPct.toFixed(1)}% ${direction} the reference price.`,
    };
  }

  if (errorPct <= 30) {
    return {
      points: interpolateScore(errorPct, 15, 30, 645, 400),
      errorPct,
      tieBreakerErrorPct: errorPct,
      tier: 'fair',
      tierLabel: 'Good Estimate',
      feedbackNote: `Solid ballpark — ${errorPct.toFixed(1)}% ${direction} across typical bazaar variance.`,
    };
  }

  if (errorPct <= 50) {
    return {
      points: interpolateScore(errorPct, 30, 50, 395, 200),
      errorPct,
      tieBreakerErrorPct: errorPct,
      tier: 'far',
      tierLabel: 'In the Ballpark',
      feedbackNote: `Within range — ${errorPct.toFixed(1)}% ${direction}.`,
    };
  }

  if (errorPct <= 80) {
    return {
      points: interpolateScore(errorPct, 50, 80, 195, 75),
      errorPct,
      tieBreakerErrorPct: errorPct,
      tier: 'far',
      tierLabel: 'Fair Shot',
      feedbackNote: `Missed the target by ${errorPct.toFixed(1)}% ${direction}.`,
    };
  }

  return {
    points: 25,
    errorPct,
    tieBreakerErrorPct: errorPct,
    tier: 'far',
    tierLabel: 'Way Off',
    feedbackNote: `Off by ${errorPct.toFixed(1)}% ${direction} — 25 participation points.`,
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
// Web Audio API Sound Effects (with global reactive mute state)
// =========================================================================
const MUTE_KEY = 'kitnayka_sound_muted_v1';
const SOUND_EVENT = 'kitnayka-sound-changed';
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
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: { muted } }));
  }
}

export function subscribeSoundMuted(listener: (muted: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<{ muted: boolean }>;
    listener(Boolean(custom.detail?.muted));
  };
  window.addEventListener(SOUND_EVENT, handler);
  return () => window.removeEventListener(SOUND_EVENT, handler);
}

export type SoundEffectKind =
  | 'exact'
  | 'good'
  | 'far'
  | 'timeout'
  | 'tick'
  | 'tickUrgent'
  | 'roundVictory'
  | 'finish';

export function playGameTone(kind: SoundEffectKind): void {
  if (isSoundMuted()) return;
  if (typeof window === 'undefined') return;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;

  try {
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    const now = audioCtx.currentTime;

    const playNote = (
      freq: number,
      startOffset: number,
      duration: number,
      gainVal = 0.06,
      type: OscillatorType = 'sine',
    ) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.025);
    };

    switch (kind) {
      case 'exact':
        // Bright celebratory triad for exact Rs. match
        playNote(587.33, 0, 0.14, 0.06, 'triangle');
        playNote(783.99, 0.07, 0.15, 0.06, 'triangle');
        playNote(987.77, 0.14, 0.16, 0.06, 'sine');
        playNote(1174.66, 0.21, 0.34, 0.07, 'sine');
        break;
      case 'good':
        // Crisp positive chime for accurate guess (<=10%)
        playNote(523.25, 0, 0.12, 0.055, 'triangle');
        playNote(659.25, 0.08, 0.16, 0.055, 'sine');
        playNote(783.99, 0.16, 0.24, 0.05, 'sine');
        break;
      case 'far':
        // Soft marimba pluck for off-target guess
        playNote(392.0, 0, 0.13, 0.04, 'triangle');
        playNote(329.63, 0.09, 0.18, 0.035, 'sine');
        break;
      case 'timeout':
        // Low descending buzz for expired timer
        playNote(261.63, 0, 0.16, 0.05, 'sawtooth');
        playNote(196.0, 0.13, 0.26, 0.045, 'triangle');
        break;
      case 'tick':
        // Gentle crisp clock tick
        playNote(920, 0, 0.035, 0.018, 'triangle');
        break;
      case 'tickUrgent':
        // Crisper final-5-second countdown tick
        playNote(1180, 0, 0.045, 0.032, 'triangle');
        break;
      case 'roundVictory':
        // Uplifting round-complete fanfare
        playNote(523.25, 0, 0.1, 0.05, 'triangle');
        playNote(659.25, 0.08, 0.1, 0.05, 'triangle');
        playNote(783.99, 0.16, 0.2, 0.06, 'sine');
        break;
      case 'finish':
        // Full 4-note match victory fanfare arpeggio
        playNote(523.25, 0, 0.13, 0.055, 'triangle');
        playNote(659.25, 0.1, 0.13, 0.055, 'triangle');
        playNote(783.99, 0.2, 0.14, 0.06, 'triangle');
        playNote(1046.5, 0.3, 0.42, 0.075, 'sine');
        playNote(783.99, 0.3, 0.38, 0.04, 'sine');
        break;
    }
  } catch {
    // Ignore audio context autoplay restrictions
  }
}
