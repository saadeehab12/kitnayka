import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  LogOut,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import type { ActiveGameSession, FriendRoom, RoundAnswer, UserProfile } from '../types/game';
import {
  evaluateRoundGuess,
  formatErrorPct,
  formatPkr,
  isSoundMuted,
  playGameTone,
  ROUND_DURATION_SECONDS,
  setSoundMuted,
  subscribeSoundMuted,
  validateGuessInput,
} from '../utils/scoring';

interface GameplayScreenProps {
  session: ActiveGameSession;
  user: UserProfile;
  activeRoom: FriendRoom | null;
  onUpdateSession: (next: ActiveGameSession) => void;
  onCompleteGame: (completedSession: ActiveGameSession) => void;
  onExitGame: () => void;
}

export function GameplayScreen({
  session,
  user,
  activeRoom,
  onUpdateSession,
  onCompleteGame,
  onExitGame,
}: GameplayScreenProps) {
  const currentQuestion = session.questions[session.currentRoundIndex];
  const currentAnswer = session.answers[session.currentRoundIndex] ?? null;

  const [guessRaw, setGuessRaw] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const [confirmExit, setConfirmExit] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (session.phase !== 'PLAYING') return 0;
    return Math.max(0, Math.ceil((session.roundDeadlineAt - Date.now()) / 1000));
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const lockSubmitRef = useRef(false);
  const lastTickSecondRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeSoundMuted(setMuted);
  }, []);

  // Reset input, lock, and tick tracker whenever round or phase enters PLAYING
  useEffect(() => {
    if (session.phase === 'PLAYING') {
      lockSubmitRef.current = false;
      lastTickSecondRef.current = null;
      setGuessRaw('');
      setInputError(null);
      setSecondsLeft(Math.max(0, Math.ceil((session.roundDeadlineAt - Date.now()) / 1000)));
      setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }
  }, [session.currentRoundIndex, session.phase, session.roundDeadlineAt]);

  const commitRoundResult = useCallback(
    (guessPkr: number | null, timedOut: boolean) => {
      if (lockSubmitRef.current) return;
      if (session.phase !== 'PLAYING') return;
      if (session.answers.length > session.currentRoundIndex) return;
      if (!currentQuestion) return;

      lockSubmitRef.current = true;

      const evalResult = evaluateRoundGuess(
        guessPkr,
        currentQuestion.referencePricePkr,
        timedOut,
      );

      const remaining = timedOut
        ? 0
        : Math.max(0, Math.ceil((session.roundDeadlineAt - Date.now()) / 1000));

      const roundAnswer: RoundAnswer = {
        questionId: currentQuestion.id,
        guessPkr,
        actualPricePkr: currentQuestion.referencePricePkr,
        errorPct: evalResult.errorPct,
        points: evalResult.points,
        timedOut,
        submittedAt: Date.now(),
        timeRemainingSec: remaining,
      };

      if (evalResult.tier === 'exact') playGameTone('exact');
      else if (evalResult.tier === 'great' || evalResult.tier === 'good') playGameTone('good');
      else if (evalResult.tier === 'timeout') playGameTone('timeout');
      else playGameTone('far');

      const nextAnswers = [...session.answers, roundAnswer];
      const nextScore = session.totalScore + roundAnswer.points;
      const nextError = session.totalErrorPct + evalResult.tieBreakerErrorPct;

      onUpdateSession({
        ...session,
        phase: 'REVEAL',
        answers: nextAnswers,
        totalScore: nextScore,
        totalErrorPct: Number(nextError.toFixed(2)),
      });
    },
    [currentQuestion, onUpdateSession, session],
  );

  // Countdown tick & automatic timeout handling (plays once per second)
  useEffect(() => {
    if (session.phase !== 'PLAYING') return;

    const tick = () => {
      const msLeft = session.roundDeadlineAt - Date.now();
      const secs = Math.max(0, Math.ceil(msLeft / 1000));
      setSecondsLeft(secs);

      if (secs > 0 && lastTickSecondRef.current !== secs) {
        lastTickSecondRef.current = secs;
        if (secs <= 5) {
          playGameTone('tickUrgent');
        } else if (secs < ROUND_DURATION_SECONDS) {
          playGameTone('tick');
        }
      }

      if (msLeft <= 0) {
        commitRoundResult(null, true);
      }
    };

    tick();
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [session.phase, session.roundDeadlineAt, commitRoundResult]);

  const handleSubmitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (session.phase !== 'PLAYING' || lockSubmitRef.current) return;

    const validation = validateGuessInput(guessRaw);
    if (!validation.valid || !validation.value) {
      setInputError(validation.error ?? 'Enter a valid price in PKR.');
      return;
    }

    setInputError(null);
    commitRoundResult(validation.value, false);
  };

  const handleAdvanceRound = () => {
    if (session.phase !== 'REVEAL') return;

    const nextIdx = session.currentRoundIndex + 1;
    if (nextIdx >= session.questions.length) {
      playGameTone('finish');
      onCompleteGame({
        ...session,
        phase: 'FINISHED',
      });
      return;
    }

    playGameTone('roundVictory');
    const now = Date.now();
    onUpdateSession({
      ...session,
      currentRoundIndex: nextIdx,
      phase: 'PLAYING',
      roundStartedAt: now,
      roundDeadlineAt: now + ROUND_DURATION_SECONDS * 1000,
    });
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) {
      playGameTone('good');
    }
  };

  const revealEval = useMemo(() => {
    if (session.phase !== 'REVEAL' || !currentAnswer || !currentQuestion) return null;
    return evaluateRoundGuess(
      currentAnswer.guessPkr,
      currentQuestion.referencePricePkr,
      currentAnswer.timedOut,
    );
  }, [currentAnswer, currentQuestion, session.phase]);

  if (!currentQuestion) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-base text-ink-muted">Unable to load round question.</p>
        <button
          type="button"
          onClick={onExitGame}
          className="mt-4 cursor-pointer rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-brand-contrast"
        >
          Return Home
        </button>
      </div>
    );
  }

  const progressPct = Math.max(0, Math.min(100, (secondsLeft / ROUND_DURATION_SECONDS) * 100));
  const timerUrgent = secondsLeft <= 5 && session.phase === 'PLAYING';
  const modeTitle =
    session.mode === 'daily'
      ? 'Daily Challenge'
      : session.mode === 'friends'
        ? `Room ${session.roomCode ?? ''}`
        : 'Quick Play';

  const roomPlayers = activeRoom ? Object.values(activeRoom.players) : [];

  return (
    <div className="min-h-screen bg-canvas px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-3xl">
        {/* Focused Distraction-Free HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bazaar pb-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold text-brand-text">KitnayKa?</span>
            <span aria-hidden="true" className="text-bazaar-strong">
              ·
            </span>
            <span className="text-sm font-medium text-ink-muted">{modeTitle}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-ink-muted">Round</div>
              <div className="font-mono-tabular text-sm font-semibold text-ink">
                {session.currentRoundIndex + 1} / {session.questions.length}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-ink-muted">Score</div>
              <div className="font-mono-tabular text-sm font-semibold text-brand-text">
                {session.totalScore.toLocaleString()} pts
              </div>
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-bazaar bg-surface text-ink-muted transition-colors hover:border-brand hover:text-brand-text"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            {!confirmExit ? (
              <button
                type="button"
                onClick={() => setConfirmExit(true)}
                aria-label="Exit game"
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-bazaar bg-surface px-3 text-xs font-medium text-ink-muted transition-colors hover:border-terracotta hover:text-terracotta"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Exit</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onExitGame}
                  className="cursor-pointer rounded-lg bg-[#9E1E1B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7D1715]"
                >
                  Confirm Exit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmExit(false)}
                  className="cursor-pointer rounded-lg border border-bazaar bg-surface px-2.5 py-2 text-xs font-medium text-ink-muted"
                >
                  Stay
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Countdown Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
            <span className="text-ink-muted">
              Player: <strong className="text-ink">{user.displayName}</strong>
            </span>
            <span
              className={`font-mono-tabular inline-flex items-center gap-1.5 font-semibold ${
                timerUrgent ? 'text-terracotta' : 'text-brand-text'
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {session.phase === 'PLAYING' ? `${secondsLeft}s remaining` : 'Round locked'}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-soft">
            <div
              className={`h-full transition-all duration-200 ${
                timerUrgent ? 'bg-terracotta' : 'bg-brand'
              }`}
              style={{
                width: `${session.phase === 'PLAYING' ? progressPct : 0}%`,
              }}
            />
          </div>
        </div>

        {/* Product Card */}
        <div className="mt-6 animate-enter">
          <ProductVisual question={currentQuestion} />
        </div>

        {/* Interactive Guess Form OR Immediate Answer Reveal */}
        {session.phase === 'PLAYING' ? (
          <form
            onSubmit={handleSubmitGuess}
            className="mt-6 rounded-2xl border border-bazaar bg-surface p-5 sm:p-6"
          >
            <label
              htmlFor="pkr-guess-input"
              className="block font-display text-lg font-semibold text-ink"
            >
              What is the price in Pakistani Rupees (PKR)?
            </label>
            <p className="mt-1 text-xs text-ink-muted">
              One guess per round. Enter whole rupees without currency symbols.
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <span className="font-mono-tabular pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-lg font-semibold text-ink-muted">
                  Rs.
                </span>
                <input
                  ref={inputRef}
                  id="pkr-guess-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 1500"
                  value={guessRaw}
                  onChange={(e) => {
                    setGuessRaw(e.target.value.replace(/[^\d,]/g, ''));
                    if (inputError) setInputError(null);
                  }}
                  className="font-mono-tabular h-14 w-full rounded-xl border border-bazaar-strong bg-canvas pr-4 pl-14 text-2xl font-bold text-ink placeholder:text-ink-muted/60 focus:border-brand focus:bg-surface focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-14 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-7 text-base font-semibold text-brand-contrast transition-colors hover:bg-brand-hover whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span>Lock Price</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {inputError && (
              <p
                role="alert"
                className="mt-3 flex items-center gap-1.5 text-sm font-medium text-terracotta"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{inputError}</span>
              </p>
            )}
          </form>
        ) : (
          revealEval &&
          currentAnswer && (
            <div className="mt-6 animate-enter rounded-2xl border border-bazaar bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-bazaar pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    {revealEval.tier === 'timeout' ? (
                      <AlertCircle className="h-5 w-5 text-terracotta" aria-hidden="true" />
                    ) : (
                      <CheckCircle2
                        className={`h-5 w-5 ${
                          revealEval.points >= 600 ? 'text-brand-text' : 'text-mustard'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <h3 className="font-display text-xl font-bold text-ink">
                      {revealEval.tierLabel}
                    </h3>
                  </div>
                  <p className="mt-1 text-sm text-ink-muted">{revealEval.feedbackNote}</p>
                </div>

                <div className="text-right">
                  <div className="text-xs font-medium text-ink-muted">Round Points</div>
                  <div className="font-mono-tabular text-2xl font-bold text-brand-text">
                    +{revealEval.points.toLocaleString()} pts
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-canvas p-3.5">
                  <div className="text-xs font-medium text-ink-muted">Reference Price</div>
                  <div className="font-mono-tabular mt-1 text-xl font-bold text-brand-text">
                    {formatPkr(currentQuestion.referencePricePkr)}
                  </div>
                </div>

                <div className="rounded-xl bg-canvas p-3.5">
                  <div className="text-xs font-medium text-ink-muted">Your Guess</div>
                  <div className="font-mono-tabular mt-1 text-xl font-bold text-ink">
                    {currentAnswer.guessPkr ? formatPkr(currentAnswer.guessPkr) : 'Timed Out'}
                  </div>
                </div>

                <div className="rounded-xl bg-canvas p-3.5">
                  <div className="text-xs font-medium text-ink-muted">Percentage Error</div>
                  <div className="font-mono-tabular mt-1 text-xl font-bold text-ink">
                    {formatErrorPct(currentAnswer.errorPct)}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-bazaar pt-4 text-xs text-ink-muted">
                <div className="flex items-start gap-1.5">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-text" aria-hidden="true" />
                  <span>
                    {currentQuestion.referenceDate} · {currentQuestion.sourceInfo}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={handleAdvanceRound}
                  className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-contrast transition-colors hover:bg-brand-hover whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span>
                    {session.currentRoundIndex + 1 >= session.questions.length
                      ? 'See Final Results'
                      : `Next Round (${session.currentRoundIndex + 2} of ${session.questions.length})`}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )
        )}

        {/* Live Friend Room Progress Strip (only during Friend Room mode) */}
        {session.mode === 'friends' && roomPlayers.length > 0 && (
          <div className="mt-6 rounded-2xl border border-bazaar bg-surface p-4">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-ink-muted">
              <span>Room {activeRoom?.code} Live Progress</span>
              <span>{activeRoom?.isDemo ? 'Local Demo Room' : 'Online Synced'}</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {roomPlayers.map((p) => (
                <div
                  key={p.uid}
                  className="flex items-center justify-between rounded-lg bg-canvas px-3 py-2 text-xs"
                >
                  <span className="truncate font-semibold text-ink">
                    {p.displayName} ({p.roundsCompleted}/5)
                  </span>
                  <span className="font-mono-tabular font-semibold text-brand-text">
                    {p.totalScore.toLocaleString()} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
