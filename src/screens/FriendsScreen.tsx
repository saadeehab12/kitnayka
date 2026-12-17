import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Info,
  LogIn,
  Plus,
  Users,
} from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { isFirebaseConfigured } from '../services/firebaseClient';
import {
  createFriendRoom,
  joinFriendRoom,
  startFriendRoomMatch,
  subscribeToFriendRoom,
} from '../services/storageService';
import {
  ALL_CATEGORIES,
  type CategorySelection,
  type FriendRoom,
  type UserProfile,
} from '../types/game';

interface FriendsScreenProps {
  user: UserProfile;
  activeRoom: FriendRoom | null;
  onSetActiveRoom: (room: FriendRoom | null) => void;
  onLaunchRoomMatch: (room: FriendRoom) => void;
  onNavigate: (path: AppRoute) => void;
}

export function FriendsScreen({
  user,
  activeRoom,
  onSetActiveRoom,
  onLaunchRoomMatch,
  onNavigate,
}: FriendsScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategorySelection>('All');
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Subscribe to live room updates when in a lobby
  useEffect(() => {
    if (!activeRoom) return;
    const unsub = subscribeToFriendRoom(
      activeRoom.code,
      activeRoom.isDemo,
      (updated) => {
        if (!updated) return;
        onSetActiveRoom(updated);
        if (updated.status === 'playing') {
          onLaunchRoomMatch(updated);
        }
      },
      (errMsg) => setError(errMsg),
    );
    return unsub;
  }, [activeRoom?.code, activeRoom?.isDemo, onLaunchRoomMatch, onSetActiveRoom]);

  const handleCreateRoom = async () => {
    setError(null);
    setLoading(true);
    try {
      const room = await createFriendRoom(user, selectedCategory);
      onSetActiveRoom(room);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create room.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const room = await joinFriendRoom(joinCode, user);
      onSetActiveRoom(room);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to join room.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartMatch = async () => {
    if (!activeRoom) return;
    setError(null);
    setLoading(true);
    try {
      const started = await startFriendRoomMatch(activeRoom, user.uid);
      onSetActiveRoom(started);
      onLaunchRoomMatch(started);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start match.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!activeRoom) return;
    try {
      await navigator.clipboard.writeText(activeRoom.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const isOnlineReady = isFirebaseConfigured && user.isOnlineVerified;

  if (activeRoom) {
    const players = Object.values(activeRoom.players).sort((a, b) => a.joinedAt - b.joinedAt);
    const isHost = activeRoom.hostUid === user.uid;

    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-bazaar bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-bazaar pb-5">
            <div>
              <p className="text-xs font-medium text-ink-muted">
                {activeRoom.isDemo ? 'Local Browser Demo Room' : 'Live Online Room'} ·{' '}
                {activeRoom.categoryFilter}
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-ink">
                Room Lobby
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <div className="rounded-xl border border-bazaar-strong bg-canvas px-4 py-2 text-center">
                <div className="text-[11px] font-medium text-ink-muted">Room Code</div>
                <div className="font-mono-tabular text-2xl font-bold tracking-widest text-brand-text">
                  {activeRoom.code}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label="Copy room code"
                className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-bazaar-strong bg-canvas text-ink hover:border-brand"
              >
                {copied ? <Check className="h-4 w-4 text-brand-text" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {activeRoom.isDemo && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-mustard-soft p-3.5 text-xs text-mustard-text">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Demo Mode Room: Syncs live across tabs in this browser. Sign in with Google for
                cross-device multiplayer with friends on separate phones.
              </span>
            </div>
          )}

          {/* Player Roster (Max 4) */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm">
              <h2 className="font-semibold text-ink">
                Players ({players.length} / 4)
              </h2>
              <span className="text-xs text-ink-muted">
                All players receive the same 5 questions
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {players.map((p) => (
                <div
                  key={p.uid}
                  className="flex items-center justify-between rounded-xl border border-bazaar bg-canvas px-4 py-3"
                >
                  <div>
                    <div className="font-semibold text-ink">
                      {p.displayName}
                      {p.uid === user.uid ? ' (You)' : ''}
                    </div>
                    <div className="text-xs text-ink-muted">{p.city}</div>
                  </div>
                  <span className="text-xs font-semibold text-brand-text">
                    {p.uid === activeRoom.hostUid ? 'Host' : 'Ready'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 flex items-center gap-1.5 text-sm font-medium text-terracotta"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-bazaar pt-5">
            <button
              type="button"
              onClick={() => onSetActiveRoom(null)}
              className="cursor-pointer rounded-lg border border-bazaar-strong px-4 py-2.5 text-sm font-medium text-ink-muted hover:border-terracotta hover:text-terracotta"
            >
              Leave Lobby
            </button>

            {isHost ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleStartMatch}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-brand-contrast hover:bg-brand-hover disabled:opacity-60"
              >
                <span>{loading ? 'Starting...' : 'Start Match for All'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <span className="text-sm font-medium text-ink-muted">
                Waiting for {activeRoom.hostName} to start the match...
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-brand-text">Challenge Friends</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Private 4-Player Rooms
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Create a 6-character room code or join a friend’s lobby. Everyone gets the same five
          Pakistani items and 20-second rounds.
        </p>
      </div>

      {!isOnlineReady && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-bazaar bg-mustard-soft p-4 text-xs text-mustard-text">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {isFirebaseConfigured
                ? 'You are playing as a Guest. Sign up or sign in with Google to create cross-device Firebase rooms; as a guest, rooms run locally across tabs in this browser.'
                : 'Firebase is not configured, so rooms run in Local Demo Mode.'}
            </span>
          </div>
          {isFirebaseConfigured && (
            <button
              type="button"
              onClick={() => onNavigate('/auth')}
              className="cursor-pointer rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-brand-contrast hover:bg-brand-hover whitespace-nowrap"
            >
              Sign Up / Sign In
            </button>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-xl border border-terracotta/30 bg-terracotta-soft p-4 text-sm font-medium text-terracotta"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Create Room */}
        <div className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">Create a Room</h2>
              <Plus className="h-5 w-5 text-brand-text" aria-hidden="true" />
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Generate a 6-character code and invite up to 3 friends.
            </p>

            <div className="mt-5">
              <label
                htmlFor="room-category"
                className="block text-sm font-semibold text-ink"
              >
                Question Category
              </label>
              <select
                id="room-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as CategorySelection)}
                className="mt-1.5 h-11 w-full rounded-xl border border-bazaar-strong bg-canvas px-3.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
              >
                <option value="All">All Categories (Random Mix)</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleCreateRoom}
            className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-contrast hover:bg-brand-hover disabled:opacity-60"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? 'Creating...' : 'Create Room Code'}</span>
          </button>
        </div>

        {/* Join Room */}
        <form
          onSubmit={handleJoinRoom}
          className="flex flex-col justify-between rounded-2xl border border-bazaar bg-surface p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">Join with Code</h2>
              <LogIn className="h-5 w-5 text-mustard" aria-hidden="true" />
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Enter the 6-character alphanumeric code shared by your friend.
            </p>

            <div className="mt-5">
              <label
                htmlFor="join-room-code"
                className="block text-sm font-semibold text-ink"
              >
                6-Character Room Code
              </label>
              <input
                id="join-room-code"
                type="text"
                maxLength={6}
                placeholder="e.g. K7M4PQ"
                value={joinCode}
                onChange={(e) =>
                  setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                }
                className="font-mono-tabular mt-1.5 h-12 w-full rounded-xl border border-bazaar-strong bg-canvas px-4 text-center text-xl font-bold tracking-widest text-ink uppercase focus:border-brand focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || joinCode.length !== 6}
            className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-btn-dark px-4 text-sm font-semibold text-btn-dark-text hover:bg-brand hover:text-brand-contrast disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>{loading ? 'Joining...' : 'Join Room'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
