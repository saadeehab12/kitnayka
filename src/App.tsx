import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar, type AppRoute } from './components/Navbar';
import {
  getDailyChallengeQuestions,
  getQuestionsByIds,
  getQuickPlayQuestions,
} from './data/questions';
import { LandingScreen } from './screens/LandingScreen';
import {
  consumeGoogleRedirectResult,
  formatFirebaseAuthError,
  isFirebaseConfigured,
  signOutFirebase,
  subscribeFirebaseAuth,
  testFirestoreConnection,
} from './services/firebaseClient';
import {
  clearGuestProfile,
  fetchUserGameHistory,
  getDailyAttemptForUser,
  getLocalGameHistory,
  getSavedActiveSession,
  getStoredGuestProfile,
  recordCompletedGame,
  saveActiveSession,
  saveGuestProfile,
  subscribeToFriendRoom,
  syncFirebaseUserProfile,
  updateFriendRoomProgress,
  updateOnlineProfileCity,
  type DailyAttemptRecord,
} from './services/storageService';
import type {
  ActiveGameSession,
  CategorySelection,
  FriendRoom,
  GameHistoryEntry,
  Question,
  UserProfile,
} from './types/game';
import { getKarachiDateKey, ROUND_DURATION_SECONDS } from './utils/scoring';
import { applySiteTheme, getSavedSiteTheme, type SiteTheme } from './utils/theme';

const HomeScreen = lazy(() =>
  import('./screens/HomeScreen').then((m) => ({ default: m.HomeScreen })),
);
const AuthScreen = lazy(() =>
  import('./screens/AuthScreen').then((m) => ({ default: m.AuthScreen })),
);
const DailyScreen = lazy(() =>
  import('./screens/DailyScreen').then((m) => ({ default: m.DailyScreen })),
);
const QuickPlayScreen = lazy(() =>
  import('./screens/QuickPlayScreen').then((m) => ({ default: m.QuickPlayScreen })),
);
const FriendsScreen = lazy(() =>
  import('./screens/FriendsScreen').then((m) => ({ default: m.FriendsScreen })),
);
const GameplayScreen = lazy(() =>
  import('./screens/GameplayScreen').then((m) => ({ default: m.GameplayScreen })),
);
const ResultsScreen = lazy(() =>
  import('./screens/ResultsScreen').then((m) => ({ default: m.ResultsScreen })),
);
const LeaderboardScreen = lazy(() =>
  import('./screens/LeaderboardScreen').then((m) => ({ default: m.LeaderboardScreen })),
);
const ProfileScreen = lazy(() =>
  import('./screens/ProfileScreen').then((m) => ({ default: m.ProfileScreen })),
);
const HowToPlayScreen = lazy(() =>
  import('./screens/HowToPlayScreen').then((m) => ({ default: m.HowToPlayScreen })),
);
const NotFoundScreen = lazy(() =>
  import('./screens/NotFoundScreen').then((m) => ({ default: m.NotFoundScreen })),
);

function ScreenLoader() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-bazaar-strong border-t-brand" />
      <p className="mt-3 text-sm font-medium text-ink-muted">Loading KitnayKa?...</p>
    </div>
  );
}

const VALID_ROUTES = new Set<string>([
  '/',
  '/home',
  '/auth',
  '/daily',
  '/quick-play',
  '/friends',
  '/play',
  '/results',
  '/leaderboard',
  '/profile',
  '/how-to-play',
]);

function normalizePath(raw: string): AppRoute {
  const clean = raw.replace(/\/+$/, '') || '/';
  if (VALID_ROUTES.has(clean)) return clean as AppRoute;
  return '/404';
}

const DEFAULT_FALLBACK_GUEST: UserProfile = {
  uid: 'guest_default_local',
  displayName: 'Guest Player',
  city: 'Lahore',
  isGuest: true,
  isOnlineVerified: false,
  createdAt: 0,
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizePath(typeof window !== 'undefined' ? window.location.pathname : '/'),
  );

  const [siteTheme, setSiteTheme] = useState<SiteTheme>(() => getSavedSiteTheme());

  const [explicitUser, setExplicitUser] = useState<UserProfile | null>(() =>
    getStoredGuestProfile(),
  );
  const [activeSession, setActiveSession] = useState<ActiveGameSession | null>(() =>
    getSavedActiveSession(),
  );
  const [lastResult, setLastResult] = useState<{
    entry: GameHistoryEntry;
    questions: Question[];
    savedOnline: boolean;
    saveError?: string;
  } | null>(null);

  const [activeRoom, setActiveRoom] = useState<FriendRoom | null>(null);
  const [dailyAttempt, setDailyAttempt] = useState<DailyAttemptRecord | null>(null);
  const [history, setHistory] = useState<GameHistoryEntry[]>([]);
  const [authSyncError, setAuthSyncError] = useState<string | null>(null);

  const effectiveUser = explicitUser ?? DEFAULT_FALLBACK_GUEST;

  // Apply Pakistani site theme on mount and changes
  useEffect(() => {
    applySiteTheme(siteTheme);
  }, [siteTheme]);

  const navigate = useCallback((nextPath: AppRoute) => {
    setRoute(nextPath);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Listen to browser back/forward
  useEffect(() => {
    const onPop = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Sync page title per route
  useEffect(() => {
    const titles: Record<AppRoute, string> = {
      '/': 'KitnayKa? (کتنے کا؟) — Guess the price. Beat your friends.',
      '/home': 'Home — KitnayKa?',
      '/auth': 'Sign In & Guest Access — KitnayKa?',
      '/daily': 'Daily Challenge — KitnayKa?',
      '/quick-play': 'Quick Play Categories — KitnayKa?',
      '/friends': 'Challenge Friends — KitnayKa?',
      '/play': 'Playing Match — KitnayKa?',
      '/results': 'Match Results — KitnayKa?',
      '/leaderboard': 'Leaderboards — KitnayKa?',
      '/profile': 'Player Profile — KitnayKa?',
      '/how-to-play': 'How to Play — KitnayKa?',
      '/404': 'Page Not Found — KitnayKa?',
    };
    document.title = titles[route] ?? 'KitnayKa?';
  }, [route]);

  // Subscribe to Firebase auth changes; defer server probe so first paint stays instant
  useEffect(() => {
    let timerId: number | undefined;
    if (isFirebaseConfigured) {
      timerId = window.setTimeout(() => {
        void testFirestoreConnection();
      }, 600);
      void consumeGoogleRedirectResult().catch((err) => {
        setAuthSyncError(formatFirebaseAuthError(err));
      });
    }
    const unsub = subscribeFirebaseAuth((fbUser) => {
      if (fbUser) {
        setAuthSyncError(null);
        void syncFirebaseUserProfile(
          fbUser.uid,
          fbUser.displayName || fbUser.email?.split('@')[0] || 'Player',
          fbUser.email ?? undefined,
        )
          .then((synced) => {
            setExplicitUser(synced);
          })
          .catch((err) => {
            console.error('Failed to sync online player profile:', err);
            setAuthSyncError(
              err instanceof Error
                ? 'Signed in with Google, but could not sync Firestore profile. Please verify Firestore connectivity and try again.'
                : 'Could not sync online profile.',
            );
          });
      } else {
        setExplicitUser((prev) => (prev && !prev.isGuest ? getStoredGuestProfile() : prev));
      }
    });
    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      unsub();
    };
  }, []);

  // Load history & today's daily attempt whenever effectiveUser changes
  const refreshUserRecords = useCallback(
    async (uid: string, onlineVerified = effectiveUser.isOnlineVerified) => {
      try {
        const [historyItems, todayAttempt] = await Promise.all([
          fetchUserGameHistory(uid, onlineVerified),
          getDailyAttemptForUser(uid, getKarachiDateKey()),
        ]);
        setHistory(historyItems);
        setDailyAttempt(todayAttempt);
      } catch (err) {
        console.warn('Unable to fetch remote records, falling back to local history:', err);
        setHistory(getLocalGameHistory(uid));
      }
    },
    [effectiveUser.isOnlineVerified],
  );

  useEffect(() => {
    void refreshUserRecords(effectiveUser.uid, effectiveUser.isOnlineVerified);
  }, [effectiveUser.uid, effectiveUser.isOnlineVerified, refreshUserRecords]);

  // Keep room subscription active while playing or viewing results in a Friend Room
  useEffect(() => {
    if (!activeSession || activeSession.mode !== 'friends' || !activeSession.roomCode) {
      return;
    }
    const isDemoRoom = activeRoom?.isDemo ?? !effectiveUser.isOnlineVerified;
    return subscribeToFriendRoom(activeSession.roomCode, isDemoRoom, (updated) => {
      if (updated) setActiveRoom(updated);
    });
  }, [activeSession?.mode, activeSession?.roomCode, activeRoom?.isDemo, effectiveUser.isOnlineVerified]);

  const startSession = useCallback(
    (
      mode: ActiveGameSession['mode'],
      categoryFilter: CategorySelection,
      questions: Question[],
      options?: { dailyDate?: string; roomCode?: string },
    ) => {
      const now = Date.now();
      const newSession: ActiveGameSession = {
        sessionId: `match_${now}_${Math.random().toString(36).slice(2, 7)}`,
        mode,
        categoryFilter,
        dailyDate: options?.dailyDate,
        roomCode: options?.roomCode,
        questions,
        currentRoundIndex: 0,
        phase: 'PLAYING',
        roundStartedAt: now,
        roundDeadlineAt: now + ROUND_DURATION_SECONDS * 1000,
        answers: [],
        totalScore: 0,
        totalErrorPct: 0,
      };
      setActiveSession(newSession);
      saveActiveSession(newSession);
      navigate('/play');
    },
    [navigate],
  );

  const handleStartDaily = useCallback(async () => {
    const todayKey = getKarachiDateKey();
    const existing = await getDailyAttemptForUser(effectiveUser.uid, todayKey);
    if (existing) {
      setDailyAttempt(existing);
      navigate('/daily');
      return;
    }
    const dailyQuestions = getDailyChallengeQuestions(todayKey);
    startSession('daily', 'All', dailyQuestions, { dailyDate: todayKey });
  }, [effectiveUser.uid, navigate, startSession]);

  const handleStartQuickCategory = useCallback(
    (category: CategorySelection) => {
      const questions = getQuickPlayQuestions(category, 5);
      startSession('quick', category, questions);
    },
    [startSession],
  );

  const handleLaunchRoomMatch = useCallback(
    (room: FriendRoom) => {
      if (activeSession?.mode === 'friends' && activeSession.roomCode === room.code) {
        if (route !== '/play' && activeSession.phase !== 'FINISHED') {
          navigate('/play');
        }
        return;
      }
      const roomQuestions = getQuestionsByIds(room.questionIds);
      if (roomQuestions.length === 0) return;
      setActiveRoom(room);
      startSession('friends', room.categoryFilter, roomQuestions, { roomCode: room.code });
    },
    [activeSession, navigate, route, startSession],
  );

  const handleUpdateSession = useCallback(
    (next: ActiveGameSession) => {
      setActiveSession(next);
      saveActiveSession(next);

      if (next.mode === 'friends' && next.roomCode && next.phase === 'REVEAL') {
        const isDemoRoom = activeRoom?.isDemo ?? !effectiveUser.isOnlineVerified;
        void updateFriendRoomProgress(next.roomCode, isDemoRoom, {
          uid: effectiveUser.uid,
          displayName: effectiveUser.displayName,
          city: effectiveUser.city,
          joinedAt: activeRoom?.players[effectiveUser.uid]?.joinedAt ?? Date.now(),
          roundsCompleted: next.answers.length,
          totalScore: next.totalScore,
          totalErrorPct: next.totalErrorPct,
          finished: false,
        });
      }
    },
    [activeRoom, effectiveUser],
  );

  const handleCompleteGame = useCallback(
    async (completed: ActiveGameSession) => {
      const exactCount = completed.answers.filter((a) => a.points === 1000).length;
      const entry: GameHistoryEntry = {
        id: completed.sessionId,
        uid: effectiveUser.uid,
        displayName: effectiveUser.displayName,
        city: effectiveUser.city,
        mode: completed.mode,
        categoryFilter: completed.categoryFilter,
        dailyDate: completed.dailyDate,
        roomCode: completed.roomCode,
        totalScore: completed.totalScore,
        totalErrorPct: Number(completed.totalErrorPct.toFixed(2)),
        exactCount,
        rounds: completed.answers,
        completedAt: Date.now(),
        isDemo: !effectiveUser.isOnlineVerified,
      };

      setActiveSession(null);
      saveActiveSession(null);

      if (completed.mode === 'friends' && completed.roomCode) {
        const isDemoRoom = activeRoom?.isDemo ?? !effectiveUser.isOnlineVerified;
        try {
          await updateFriendRoomProgress(completed.roomCode, isDemoRoom, {
            uid: effectiveUser.uid,
            displayName: effectiveUser.displayName,
            city: effectiveUser.city,
            joinedAt: activeRoom?.players[effectiveUser.uid]?.joinedAt ?? Date.now(),
            roundsCompleted: completed.answers.length,
            totalScore: completed.totalScore,
            totalErrorPct: Number(completed.totalErrorPct.toFixed(2)),
            finished: true,
          });
        } catch (err) {
          console.warn('Could not update friend room final status:', err);
        }
      }

      const saveRes = await recordCompletedGame(effectiveUser, entry);
      await refreshUserRecords(effectiveUser.uid);

      setLastResult({
        entry,
        questions: completed.questions,
        savedOnline: saveRes.savedOnline,
        saveError: saveRes.errorMessage,
      });
      navigate('/results');
    },
    [activeRoom, effectiveUser, navigate, refreshUserRecords],
  );

  const handleExitGame = useCallback(() => {
    setActiveSession(null);
    saveActiveSession(null);
    navigate('/home');
  }, [navigate]);

  const handleGuestLogin = (displayName: string, city: string) => {
    const profile = saveGuestProfile(displayName, city);
    setExplicitUser(profile);
    navigate('/home');
  };

  const handleUpdateProfile = async (displayName: string, city: string) => {
    const updated = await updateOnlineProfileCity(effectiveUser, displayName, city);
    setExplicitUser(updated);
  };

  const handleSignOut = async () => {
    if (!effectiveUser.isGuest && isFirebaseConfigured) {
      await signOutFirebase();
    }
    clearGuestProfile();
    setExplicitUser(null);
    setActiveRoom(null);
    navigate('/auth');
  };

  // Focused distraction-free gameplay view (no Navbar or Footer)
  if (route === '/play') {
    if (!activeSession) {
      return (
        <div className="min-h-screen bg-canvas">
          <Navbar currentPath={route} user={explicitUser} onNavigate={navigate} />
          <div className="mx-auto max-w-xl px-4 py-16 text-center">
            <h1 className="font-display text-2xl font-bold text-ink">
              No active match found
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Start a Quick Play match or today’s Daily Challenge to enter the arena.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/quick-play')}
                className="cursor-pointer rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-contrast"
              >
                Choose Quick Play
              </button>
              <button
                type="button"
                onClick={() => navigate('/daily')}
                className="cursor-pointer rounded-xl border border-bazaar-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink"
              >
                Daily Challenge
              </button>
            </div>
          </div>
          <Footer theme={siteTheme} onChangeTheme={setSiteTheme} onNavigate={navigate} />
        </div>
      );
    }

    return (
      <Suspense fallback={<ScreenLoader />}>
        <GameplayScreen
          session={activeSession}
          user={effectiveUser}
          activeRoom={activeRoom}
          onUpdateSession={handleUpdateSession}
          onCompleteGame={(completed) => void handleCompleteGame(completed)}
          onExitGame={handleExitGame}
        />
      </Suspense>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar currentPath={route} user={explicitUser} onNavigate={navigate} />

      <main className="flex-1">
        {route === '/' && (
          <LandingScreen
            theme={siteTheme}
            onChangeTheme={setSiteTheme}
            onNavigate={navigate}
            onQuickStartCategory={handleStartQuickCategory}
            onStartDaily={() => void handleStartDaily()}
          />
        )}

        <Suspense fallback={<ScreenLoader />}>
          {route === '/home' && (
            <HomeScreen
              theme={siteTheme}
              onChangeTheme={setSiteTheme}
              user={effectiveUser}
              activeSession={activeSession}
              dailyAttempt={dailyAttempt}
              history={history}
              onResumeGame={() => navigate('/play')}
              onStartDaily={() => void handleStartDaily()}
              onStartQuickCategory={handleStartQuickCategory}
              onNavigate={navigate}
            />
          )}

          {route === '/auth' && (
            <AuthScreen
              user={explicitUser}
              authSyncError={authSyncError}
              onGuestLogin={handleGuestLogin}
              onOnlineAuthenticated={() => navigate('/home')}
              onNavigate={navigate}
            />
          )}

          {route === '/daily' && (
            <DailyScreen
              user={effectiveUser}
              dailyAttempt={dailyAttempt}
              onStartDaily={() => void handleStartDaily()}
              onNavigate={navigate}
            />
          )}

          {route === '/quick-play' && (
            <QuickPlayScreen onStartQuickPlay={handleStartQuickCategory} />
          )}

          {route === '/friends' && (
            <FriendsScreen
              user={effectiveUser}
              activeRoom={activeRoom}
              onSetActiveRoom={setActiveRoom}
              onLaunchRoomMatch={handleLaunchRoomMatch}
              onNavigate={navigate}
            />
          )}

          {route === '/results' &&
            (lastResult ? (
              <ResultsScreen
                user={effectiveUser}
                result={lastResult.entry}
                questions={lastResult.questions}
                savedOnline={lastResult.savedOnline}
                saveError={lastResult.saveError}
                activeRoom={activeRoom}
                onPlayAgain={() => {
                  if (lastResult.entry.mode === 'friends') {
                    setActiveRoom(null);
                    navigate('/friends');
                  } else {
                    handleStartQuickCategory(lastResult.entry.categoryFilter);
                  }
                }}
                onNavigate={navigate}
              />
            ) : (
              <HomeScreen
                theme={siteTheme}
                onChangeTheme={setSiteTheme}
                user={effectiveUser}
                activeSession={activeSession}
                dailyAttempt={dailyAttempt}
                history={history}
                onResumeGame={() => navigate('/play')}
                onStartDaily={() => void handleStartDaily()}
                onStartQuickCategory={handleStartQuickCategory}
                onNavigate={navigate}
              />
            ))}

          {route === '/leaderboard' && (
            <LeaderboardScreen user={effectiveUser} onNavigate={navigate} />
          )}

          {route === '/profile' && (
            <ProfileScreen
              user={effectiveUser}
              history={history}
              onUpdateProfile={handleUpdateProfile}
              onSignOut={handleSignOut}
              onNavigate={navigate}
            />
          )}

          {route === '/how-to-play' && <HowToPlayScreen onNavigate={navigate} />}

          {route === '/404' && <NotFoundScreen onNavigate={navigate} />}
        </Suspense>
      </main>

      <Footer theme={siteTheme} onChangeTheme={setSiteTheme} onNavigate={navigate} />
    </div>
  );
}
