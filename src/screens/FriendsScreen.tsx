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
}

export function FriendsScreen({
  user,
  activeRoom,
  onSetActiveRoom,
  onLaunchRoomMatch,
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
        <div className="rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5DEC9] pb-5">
            <div>
              <p className="text-xs font-medium text-[#5A554C]">
                {activeRoom.isDemo ? 'Local Browser Demo Room' : 'Live Online Room'} ·{' '}
                {activeRoom.categoryFilter}
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-[#1C2420]">
                Room Lobby
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <div className="rounded-xl border border-[#D4CBB3] bg-[#FAF6EE] px-4 py-2 text-center">
                <div className="text-[11px] font-medium text-[#5A554C]">Room Code</div>
                <div className="font-mono-tabular text-2xl font-bold tracking-widest text-[#0B5D3B]">
                  {activeRoom.code}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label="Copy room code"
                className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-[#D4CBB3] bg-[#FAF6EE] text-[#1C2420] hover:border-[#0B5D3B]"
              >
                {copied ? <Check className="h-4 w-4 text-[#0B5D3B]" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {activeRoom.isDemo && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#FCF3DC] p-3.5 text-xs text-[#6B4B07]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Demo Mode Room: Syncs live across tabs in this browser. For cross-device multiplayer
                with friends on separate phones, configure Firebase and sign in online.
              </span>
            </div>
          )}

          {/* Player Roster (Max 4) */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm">
              <h2 className="font-semibold text-[#1C2420]">
                Players ({players.length} / 4)
              </h2>
              <span className="text-xs text-[#5A554C]">
                All players receive the same 5 questions
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {players.map((p) => (
                <div
                  key={p.uid}
                  className="flex items-center justify-between rounded-xl border border-[#E5DEC9] bg-[#FAF6EE] px-4 py-3"
                >
                  <div>
                    <div className="font-semibold text-[#1C2420]">
                      {p.displayName}
                      {p.uid === user.uid ? ' (You)' : ''}
                    </div>
                    <div className="text-xs text-[#5A554C]">{p.city}</div>
                  </div>
                  <span className="text-xs font-semibold text-[#0B5D3B]">
                    {p.uid === activeRoom.hostUid ? 'Host' : 'Ready'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 flex items-center gap-1.5 text-sm font-medium text-[#B84A2E]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DEC9] pt-5">
            <button
              type="button"
              onClick={() => onSetActiveRoom(null)}
              className="cursor-pointer rounded-lg border border-[#D4CBB3] px-4 py-2.5 text-sm font-medium text-[#5A554C] hover:border-[#B84A2E] hover:text-[#B84A2E]"
            >
              Leave Lobby
            </button>

            {isHost ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleStartMatch}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#0B5D3B] px-6 text-sm font-semibold text-[#FAF6EE] hover:bg-[#08472D] disabled:opacity-60"
              >
                <span>{loading ? 'Starting...' : 'Start Match for All'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <span className="text-sm font-medium text-[#5A554C]">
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
        <p className="text-sm font-medium text-[#0B5D3B]">Challenge Friends</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1C2420] sm:text-4xl">
          Private 4-Player Rooms
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5A554C]">
          Create a 6-character room code or join a friend’s lobby. Everyone gets the same five
          Pakistani items and 20-second rounds.
        </p>
      </div>

      {!isOnlineReady && (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[#E5DEC9] bg-[#FCF3DC] p-4 text-xs text-[#6B4B07]">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {isFirebaseConfigured
              ? 'You are playing as a Guest. Sign in with an online account to create cross-device Firebase rooms; as a guest, rooms run locally across tabs in this browser.'
              : 'Firebase is not configured, so rooms run in Local Demo Mode (you can test multi-player rooms across two browser tabs on this device). Configure Firebase in .env for cross-device rooms.'}
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-xl border border-[#B84A2E]/30 bg-[#FAECE8] p-4 text-sm font-medium text-[#B84A2E]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Create Room */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#1C2420]">Create a Room</h2>
              <Plus className="h-5 w-5 text-[#0B5D3B]" aria-hidden="true" />
            </div>
            <p className="mt-1 text-sm text-[#5A554C]">
              Generate a 6-character code and invite up to 3 friends.
            </p>

            <div className="mt-5">
              <label
                htmlFor="room-category"
                className="block text-sm font-semibold text-[#1C2420]"
              >
                Question Category
              </label>
              <select
                id="room-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as CategorySelection)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#D4CBB3] bg-[#FAF6EE] px-3.5 text-sm text-[#1C2420] focus:border-[#0B5D3B] focus:bg-[#FFFDF8] focus:outline-none"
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
            className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B5D3B] px-4 text-sm font-semibold text-[#FAF6EE] hover:bg-[#08472D] disabled:opacity-60"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? 'Creating...' : 'Create Room Code'}</span>
          </button>
        </div>

        {/* Join Room */}
        <form
          onSubmit={handleJoinRoom}
          className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#FFFDF8] p-6"
        >
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#1C2420]">Join with Code</h2>
              <LogIn className="h-5 w-5 text-[#D99B16]" aria-hidden="true" />
            </div>
            <p className="mt-1 text-sm text-[#5A554C]">
              Enter the 6-character alphanumeric code shared by your friend.
            </p>

            <div className="mt-5">
              <label
                htmlFor="join-room-code"
                className="block text-sm font-semibold text-[#1C2420]"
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
                className="font-mono-tabular mt-1.5 h-12 w-full rounded-xl border border-[#D4CBB3] bg-[#FAF6EE] px-4 text-center text-xl font-bold tracking-widest text-[#1C2420] uppercase focus:border-[#0B5D3B] focus:bg-[#FFFDF8] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || joinCode.length !== 6}
            className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1C2420] px-4 text-sm font-semibold text-[#FAF6EE] hover:bg-[#0B5D3B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>{loading ? 'Joining...' : 'Join Room'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
