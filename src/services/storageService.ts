import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getQuickPlayQuestions } from '../data/questions';
import type {
  ActiveGameSession,
  CategorySelection,
  FriendRoom,
  GameHistoryEntry,
  LeaderboardEntry,
  RoomPlayer,
  UserProfile,
} from '../types/game';
import { getKarachiDateKey } from '../utils/scoring';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from './firebaseClient';

// =========================================================================
// LocalStorage Keys
// =========================================================================
const KEYS = {
  USER_PROFILE: 'kitnayka_user_profile_v1',
  ACTIVE_SESSION: 'kitnayka_active_session_v1',
  HISTORY: 'kitnayka_game_history_v1',
  DAILY_ATTEMPTS: 'kitnayka_daily_attempts_v1',
  DEMO_LEADERBOARD: 'kitnayka_demo_leaderboard_v1',
  LOCAL_ROOMS: 'kitnayka_local_rooms_v1',
};

const ROOM_CHANNEL_NAME = 'kitnayka_room_sync_v1';

// =========================================================================
// Safe JSON LocalStorage Helpers
// =========================================================================
function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

// =========================================================================
// Guest / User Profile Persistence
// =========================================================================
export function getStoredGuestProfile(): UserProfile | null {
  return readJson<UserProfile | null>(KEYS.USER_PROFILE, null);
}

export function saveGuestProfile(displayName: string, city: string): UserProfile {
  const existing = getStoredGuestProfile();
  const profile: UserProfile = {
    uid: existing?.isGuest ? existing.uid : `guest_${Math.random().toString(36).slice(2, 10)}`,
    displayName: displayName.trim().slice(0, 50) || 'Guest Player',
    city: city.trim().slice(0, 40) || 'Lahore',
    isGuest: true,
    isOnlineVerified: false,
    createdAt: existing?.createdAt ?? Date.now(),
  };
  writeJson(KEYS.USER_PROFILE, profile);
  return profile;
}

export function clearGuestProfile(): void {
  try {
    localStorage.removeItem(KEYS.USER_PROFILE);
  } catch {
    // ignore
  }
}

const PENDING_ONLINE_CITY_KEY = 'kitnayka_pending_online_city_v1';

export function savePendingOnlineCity(city: string): void {
  const clean = city.trim().slice(0, 40);
  if (!clean) return;
  writeJson(PENDING_ONLINE_CITY_KEY, { city: clean });
}

function consumePendingOnlineCity(): string | null {
  const saved = readJson<{ city?: string } | null>(PENDING_ONLINE_CITY_KEY, null);
  try {
    localStorage.removeItem(PENDING_ONLINE_CITY_KEY);
  } catch {
    // ignore
  }
  return saved?.city ?? null;
}

export async function syncFirebaseUserProfile(
  uid: string,
  displayName: string,
  email: string | undefined,
  city = 'Karachi',
): Promise<UserProfile> {
  const localPrefs = readJson<{ city?: string } | null>(`kitnayka_city_${uid}`, null);
  const pendingCity = consumePendingOnlineCity();
  let resolvedCity = localPrefs?.city || pendingCity || city;
  let resolvedName = (displayName || 'Player').slice(0, 50);
  let createdAt = Date.now();

  if (db && isFirebaseConfigured) {
    const path = `users/${uid}`;
    try {
      const ref = doc(db, 'users', uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data() as {
          displayName?: string;
          city?: string;
          createdAt?: number;
        };
        resolvedName = data.displayName || resolvedName;
        resolvedCity = data.city || resolvedCity;
        createdAt = data.createdAt || createdAt;
      } else {
        await setDoc(ref, {
          uid,
          displayName: resolvedName,
          city: resolvedCity.slice(0, 40),
          createdAt,
          updatedAt: Date.now(),
        });
      }
      writeJson(`kitnayka_city_${uid}`, { city: resolvedCity });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  return {
    uid,
    displayName: resolvedName,
    city: resolvedCity,
    email,
    isGuest: false,
    isOnlineVerified: Boolean(db && isFirebaseConfigured),
    createdAt,
  };
}

export async function updateOnlineProfileCity(
  profile: UserProfile,
  displayName: string,
  city: string,
): Promise<UserProfile> {
  const cleanName = displayName.trim().slice(0, 50) || profile.displayName;
  const cleanCity = city.trim().slice(0, 40) || profile.city;
  writeJson(`kitnayka_city_${profile.uid}`, { city: cleanCity });

  if (!profile.isGuest && db && isFirebaseConfigured) {
    const path = `users/${profile.uid}`;
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        displayName: cleanName,
        city: cleanCity,
        updatedAt: Date.now(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  } else {
    const updated: UserProfile = {
      ...profile,
      displayName: cleanName,
      city: cleanCity,
    };
    writeJson(KEYS.USER_PROFILE, updated);
    return updated;
  }

  return {
    ...profile,
    displayName: cleanName,
    city: cleanCity,
  };
}

// =========================================================================
// Active Game Session Persistence (survives refresh!)
// =========================================================================
export function getSavedActiveSession(): ActiveGameSession | null {
  return readJson<ActiveGameSession | null>(KEYS.ACTIVE_SESSION, null);
}

export function saveActiveSession(session: ActiveGameSession | null): void {
  if (!session) {
    try {
      localStorage.removeItem(KEYS.ACTIVE_SESSION);
    } catch {
      // ignore
    }
    return;
  }
  writeJson(KEYS.ACTIVE_SESSION, session);
}

// =========================================================================
// Daily Challenge Attempt Lock (1 completed attempt per account per PKT day)
// =========================================================================
export interface DailyAttemptRecord {
  uid: string;
  dailyDate: string;
  totalScore: number;
  totalErrorPct: number;
  exactCount: number;
  completedAt: number;
}

export async function getDailyAttemptForUser(
  uid: string,
  dateKey = getKarachiDateKey(),
): Promise<DailyAttemptRecord | null> {
  const localMap = readJson<Record<string, DailyAttemptRecord>>(KEYS.DAILY_ATTEMPTS, {});
  const compositeKey = `${uid}_${dateKey}`;
  if (localMap[compositeKey]) {
    return localMap[compositeKey];
  }

  if (db && isFirebaseConfigured && !uid.startsWith('guest_')) {
    const path = `dailyAttempts/${compositeKey}`;
    try {
      const snap = await getDoc(doc(db, 'dailyAttempts', compositeKey));
      if (snap.exists()) {
        const record = snap.data() as DailyAttemptRecord;
        localMap[compositeKey] = record;
        writeJson(KEYS.DAILY_ATTEMPTS, localMap);
        return record;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  }

  return null;
}

// =========================================================================
// Game History (Local + Firestore cross-device sync)
// =========================================================================
export function getLocalGameHistory(uid?: string): GameHistoryEntry[] {
  const all = readJson<GameHistoryEntry[]>(KEYS.HISTORY, []);
  if (!uid) return all;
  return all.filter((entry) => entry.uid === uid);
}

export async function fetchUserGameHistory(
  uid: string,
  isOnlineVerified: boolean,
): Promise<GameHistoryEntry[]> {
  const local = getLocalGameHistory(uid);
  if (!isOnlineVerified || !db || !isFirebaseConfigured || uid.startsWith('guest_')) {
    return local;
  }

  const path = `users/${uid}/history`;
  try {
    const q = query(
      collection(db, 'users', uid, 'history'),
      where('uid', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    const remote: GameHistoryEntry[] = snap.docs.map((d) => {
      const data = d.data() as Omit<GameHistoryEntry, 'rounds' | 'isDemo'>;
      const localMatch = local.find((item) => item.id === data.id);
      return {
        ...data,
        rounds: localMatch?.rounds ?? [],
        isDemo: false,
      };
    });

    const mergedMap = new Map<string, GameHistoryEntry>();
    for (const item of local) mergedMap.set(item.id, item);
    for (const item of remote) mergedMap.set(item.id, item);
    return Array.from(mergedMap.values()).sort((a, b) => b.completedAt - a.completedAt);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

function getDefaultDemoLeaderboardEntries(todayKey: string): LeaderboardEntry[] {
  return [
    {
      id: `demo-daily-1-${todayKey}`,
      uid: 'demo-player-1',
      displayName: 'Zainab Tariq (Demo)',
      city: 'Lahore',
      mode: 'daily',
      dailyDate: todayKey,
      totalScore: 4200,
      totalErrorPct: 14.2,
      completedAt: Date.now() - 3600_000 * 3,
      isDemo: true,
    },
    {
      id: `demo-daily-2-${todayKey}`,
      uid: 'demo-player-2',
      displayName: 'Hamza Siddiqui (Demo)',
      city: 'Karachi',
      mode: 'daily',
      dailyDate: todayKey,
      totalScore: 3800,
      totalErrorPct: 19.6,
      completedAt: Date.now() - 3600_000 * 5,
      isDemo: true,
    },
    {
      id: `demo-daily-3-${todayKey}`,
      uid: 'demo-player-3',
      displayName: 'Areeba Khan (Demo)',
      city: 'Islamabad',
      mode: 'daily',
      dailyDate: todayKey,
      totalScore: 3400,
      totalErrorPct: 26.8,
      completedAt: Date.now() - 3600_000 * 6,
      isDemo: true,
    },
    {
      id: 'demo-all-1',
      uid: 'demo-player-4',
      displayName: 'Bilal Afridi (Demo)',
      city: 'Peshawar',
      mode: 'quick',
      totalScore: 4600,
      totalErrorPct: 8.4,
      completedAt: Date.now() - 86400_000 * 2,
      isDemo: true,
    },
    {
      id: 'demo-all-2',
      uid: 'demo-player-5',
      displayName: 'Maham Raza (Demo)',
      city: 'Multan',
      mode: 'daily',
      dailyDate: todayKey,
      totalScore: 4200,
      totalErrorPct: 14.2,
      completedAt: Date.now() - 86400_000,
      isDemo: true,
    },
  ];
}

export interface SaveCompletedGameResult {
  savedOnline: boolean;
  errorMessage?: string;
}

export async function recordCompletedGame(
  profile: UserProfile,
  entry: GameHistoryEntry,
): Promise<SaveCompletedGameResult> {
  // 1. Always persist to local history
  const history = readJson<GameHistoryEntry[]>(KEYS.HISTORY, []);
  const updatedHistory = [entry, ...history].slice(0, 60);
  writeJson(KEYS.HISTORY, updatedHistory);

  // 2. Lock Daily Challenge attempt locally
  if (entry.mode === 'daily' && entry.dailyDate) {
    const localMap = readJson<Record<string, DailyAttemptRecord>>(KEYS.DAILY_ATTEMPTS, {});
    const compositeKey = `${profile.uid}_${entry.dailyDate}`;
    localMap[compositeKey] = {
      uid: profile.uid,
      dailyDate: entry.dailyDate,
      totalScore: entry.totalScore,
      totalErrorPct: entry.totalErrorPct,
      exactCount: entry.exactCount,
      completedAt: entry.completedAt,
    };
    writeJson(KEYS.DAILY_ATTEMPTS, localMap);
  }

  // 3. Record into Demo Leaderboard (for local/guest visibility)
  if (!profile.isOnlineVerified) {
    const demoEntries = readJson<LeaderboardEntry[]>(KEYS.DEMO_LEADERBOARD, []);
    const lbItem: LeaderboardEntry = {
      id: entry.id,
      uid: profile.uid,
      displayName: profile.displayName,
      city: profile.city,
      mode: entry.mode,
      dailyDate: entry.dailyDate,
      totalScore: entry.totalScore,
      totalErrorPct: entry.totalErrorPct,
      completedAt: entry.completedAt,
      isDemo: true,
    };
    writeJson(KEYS.DEMO_LEADERBOARD, [lbItem, ...demoEntries].slice(0, 80));
    return { savedOnline: false };
  }

  // 4. Verified Online Firebase sync
  if (!db || !isFirebaseConfigured) {
    return {
      savedOnline: false,
      errorMessage: 'Firebase is not configured; score saved locally only.',
    };
  }

  try {
    // Save user match history document
    const historyPayload: Record<string, unknown> = {
      id: entry.id,
      uid: profile.uid,
      displayName: profile.displayName.slice(0, 50),
      city: profile.city.slice(0, 40),
      mode: entry.mode,
      categoryFilter: entry.categoryFilter.slice(0, 32),
      totalScore: entry.totalScore,
      totalErrorPct: entry.totalErrorPct,
      exactCount: entry.exactCount,
      completedAt: entry.completedAt,
    };
    if (entry.dailyDate) historyPayload.dailyDate = entry.dailyDate;
    if (entry.roomCode) historyPayload.roomCode = entry.roomCode;

    await setDoc(doc(db, 'users', profile.uid, 'history', entry.id), historyPayload);

    if (entry.mode === 'daily' && entry.dailyDate) {
      const compositeKey = `${profile.uid}_${entry.dailyDate}`;
      await setDoc(doc(db, 'dailyAttempts', compositeKey), {
        uid: profile.uid,
        dailyDate: entry.dailyDate,
        totalScore: entry.totalScore,
        totalErrorPct: entry.totalErrorPct,
        exactCount: entry.exactCount,
        completedAt: entry.completedAt,
      });
    }

    if (entry.mode === 'daily' || entry.mode === 'quick') {
      const lbDoc: Record<string, unknown> = {
        uid: profile.uid,
        displayName: profile.displayName.slice(0, 50),
        city: profile.city.slice(0, 40),
        mode: entry.mode,
        totalScore: entry.totalScore,
        totalErrorPct: entry.totalErrorPct,
        completedAt: entry.completedAt,
      };
      if (entry.dailyDate) {
        lbDoc.dailyDate = entry.dailyDate;
      }
      await setDoc(doc(db, 'leaderboards', entry.id), lbDoc);
    }
    return { savedOnline: true };
  } catch (error) {
    return {
      savedOnline: false,
      errorMessage:
        error instanceof Error
          ? error.message
          : 'Could not reach Firestore to verify your online score.',
    };
  }
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (a.totalErrorPct !== b.totalErrorPct) return a.totalErrorPct - b.totalErrorPct;
    return a.completedAt - b.completedAt;
  });
}

export function getDemoLeaderboard(
  scope: 'daily' | 'all-time',
  dateKey = getKarachiDateKey(),
): LeaderboardEntry[] {
  const stored = readJson<LeaderboardEntry[]>(KEYS.DEMO_LEADERBOARD, []);
  const seeded = getDefaultDemoLeaderboardEntries(dateKey);
  const merged = [...stored, ...seeded];

  const filtered =
    scope === 'daily'
      ? merged.filter((e) => e.mode === 'daily' && e.dailyDate === dateKey)
      : merged;

  return sortLeaderboard(filtered).slice(0, 25);
}

export async function fetchOnlineLeaderboard(
  scope: 'daily' | 'all-time',
  dateKey = getKarachiDateKey(),
): Promise<{ entries: LeaderboardEntry[]; error?: string }> {
  if (!db || !isFirebaseConfigured) {
    return { entries: [] };
  }
  try {
    const colRef = collection(db, 'leaderboards');
    const q =
      scope === 'daily'
        ? query(colRef, where('mode', '==', 'daily'), limit(250))
        : query(colRef, where('mode', 'in', ['daily', 'quick']), limit(250));

    const snap = await getDocs(q);
    const items: LeaderboardEntry[] = snap.docs
      .map((d) => {
        const data = d.data() as Omit<LeaderboardEntry, 'id' | 'isDemo'>;
        return {
          id: d.id,
          ...data,
          isDemo: false,
        };
      })
      .filter((item) => (scope === 'daily' ? item.dailyDate === dateKey : true));
    return { entries: sortLeaderboard(items).slice(0, 30) };
  } catch (err) {
    return {
      entries: [],
      error:
        err instanceof Error
          ? err.message
          : 'Unable to load verified online rankings.',
    };
  }
}

// =========================================================================
// Challenge Friends — Private 6-Character Rooms (up to 4 players)
// =========================================================================
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
  }
  return code;
}

function broadcastLocalRoomUpdate(room: FriendRoom): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(ROOM_CHANNEL_NAME);
      channel.postMessage({ type: 'room_update', room });
      channel.close();
    }
  } catch {
    // ignore
  }
}

function saveLocalRoom(room: FriendRoom): void {
  const map = readJson<Record<string, FriendRoom>>(KEYS.LOCAL_ROOMS, {});
  map[room.code] = room;
  writeJson(KEYS.LOCAL_ROOMS, map);
  broadcastLocalRoomUpdate(room);
}

function getLocalRoom(code: string): FriendRoom | null {
  const map = readJson<Record<string, FriendRoom>>(KEYS.LOCAL_ROOMS, {});
  return map[code.toUpperCase()] ?? null;
}

export async function createFriendRoom(
  profile: UserProfile,
  categoryFilter: CategorySelection,
): Promise<FriendRoom> {
  const code = generateRoomCode();
  const questions = getQuickPlayQuestions(categoryFilter, 5);
  const now = Date.now();
  const hostPlayer: RoomPlayer = {
    uid: profile.uid,
    displayName: profile.displayName,
    city: profile.city,
    joinedAt: now,
    roundsCompleted: 0,
    totalScore: 0,
    totalErrorPct: 0,
    finished: false,
  };

  const useOnline = Boolean(db && isFirebaseConfigured && profile.isOnlineVerified);

  const room: FriendRoom = {
    code,
    hostUid: profile.uid,
    hostName: profile.displayName,
    categoryFilter,
    status: 'lobby',
    questionIds: questions.map((q) => q.id),
    players: { [profile.uid]: hostPlayer },
    createdAt: now,
    updatedAt: now,
    isDemo: !useOnline,
  };

  if (useOnline && db) {
    const path = `rooms/${code}`;
    try {
      const firestorePayload = {
        code: room.code,
        hostUid: room.hostUid,
        hostName: room.hostName.slice(0, 50),
        categoryFilter: room.categoryFilter,
        status: room.status,
        questionIds: room.questionIds,
        players: room.players,
        createdAt: room.createdAt,
        updatedAt: room.updatedAt,
      };
      await setDoc(doc(db, 'rooms', code), firestorePayload);
      return room;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }

  saveLocalRoom(room);
  return room;
}

export async function joinFriendRoom(
  rawCode: string,
  profile: UserProfile,
): Promise<FriendRoom> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    throw new Error('Room code must be 6 letters/numbers (e.g., K7M4PQ).');
  }

  const useOnline = Boolean(db && isFirebaseConfigured && profile.isOnlineVerified);

  if (useOnline && db) {
    const ref = doc(db, 'rooms', code);
    const updatedRoom = await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        throw new Error(`No online room found with code ${code}.`);
      }
      const existing = snap.data() as Omit<FriendRoom, 'isDemo'>;
      const playerCount = Object.keys(existing.players || {}).length;
      if (!existing.players[profile.uid] && playerCount >= 4) {
        throw new Error('This room is already full (maximum 4 players).');
      }
      if (!existing.players[profile.uid] && existing.status !== 'lobby') {
        throw new Error('This match has already started.');
      }

      const nextPlayers = {
        ...existing.players,
        [profile.uid]: existing.players[profile.uid] ?? {
          uid: profile.uid,
          displayName: profile.displayName,
          city: profile.city,
          joinedAt: Date.now(),
          roundsCompleted: 0,
          totalScore: 0,
          totalErrorPct: 0,
          finished: false,
        },
      };

      const nextUpdatedAt = Date.now();
      tx.update(ref, {
        players: nextPlayers,
        updatedAt: nextUpdatedAt,
      });

      return {
        ...existing,
        players: nextPlayers,
        updatedAt: nextUpdatedAt,
        isDemo: false,
      } satisfies FriendRoom;
    });

    return updatedRoom;
  }

  // Demo local room fallback
  const local = getLocalRoom(code);
  if (!local) {
    throw new Error(
      isFirebaseConfigured
        ? `No local demo room found for ${code}. Sign in with Google to join cross-device rooms.`
        : `No local demo room found for ${code} in this browser.`,
    );
  }

  const playerCount = Object.keys(local.players).length;
  if (!local.players[profile.uid] && playerCount >= 4) {
    throw new Error('This room already has 4 players.');
  }
  if (!local.players[profile.uid] && local.status !== 'lobby') {
    throw new Error('This match has already started.');
  }

  const updated: FriendRoom = {
    ...local,
    players: {
      ...local.players,
      [profile.uid]: local.players[profile.uid] ?? {
        uid: profile.uid,
        displayName: profile.displayName,
        city: profile.city,
        joinedAt: Date.now(),
        roundsCompleted: 0,
        totalScore: 0,
        totalErrorPct: 0,
        finished: false,
      },
    },
    updatedAt: Date.now(),
  };

  saveLocalRoom(updated);
  return updated;
}

export async function startFriendRoomMatch(room: FriendRoom, hostUid: string): Promise<FriendRoom> {
  if (room.hostUid !== hostUid) {
    throw new Error('Only the room host can start the match.');
  }

  const nextStatus = 'playing' as const;
  const now = Date.now();

  if (!room.isDemo && db && isFirebaseConfigured) {
    const ref = doc(db, 'rooms', room.code);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error('Room no longer exists.');
      tx.update(ref, { status: nextStatus, updatedAt: now });
    });
    return { ...room, status: nextStatus, updatedAt: now };
  }

  const updated: FriendRoom = {
    ...room,
    status: nextStatus,
    updatedAt: now,
  };
  saveLocalRoom(updated);
  return updated;
}

export async function updateFriendRoomProgress(
  roomCode: string,
  isDemoRoom: boolean,
  playerUpdate: RoomPlayer,
): Promise<void> {
  const now = Date.now();

  if (!isDemoRoom && db && isFirebaseConfigured) {
    const ref = doc(db, 'rooms', roomCode);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const data = snap.data() as Omit<FriendRoom, 'isDemo'>;
      const nextPlayers = {
        ...data.players,
        [playerUpdate.uid]: playerUpdate,
      };
      const everyoneDone = Object.values(nextPlayers).every((p) => p.finished);
      tx.update(ref, {
        players: nextPlayers,
        status: everyoneDone ? 'finished' : data.status,
        updatedAt: now,
      });
    });
    return;
  }

  const local = getLocalRoom(roomCode);
  if (!local) return;
  const nextPlayers = {
    ...local.players,
    [playerUpdate.uid]: playerUpdate,
  };
  const everyoneDone = Object.values(nextPlayers).every((p) => p.finished);
  saveLocalRoom({
    ...local,
    players: nextPlayers,
    status: everyoneDone ? 'finished' : local.status,
    updatedAt: now,
  });
}

export function subscribeToFriendRoom(
  code: string,
  isDemoRoom: boolean,
  onUpdate: (room: FriendRoom | null) => void,
  onError?: (msg: string) => void,
): () => void {
  const normalized = code.trim().toUpperCase();

  if (!isDemoRoom && db && isFirebaseConfigured) {
    const path = `rooms/${normalized}`;
    const ref = doc(db, 'rooms', normalized);
    return onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          onUpdate(null);
          return;
        }
        const data = snap.data() as Omit<FriendRoom, 'isDemo'>;
        onUpdate({ ...data, isDemo: false });
      },
      (err) => {
        onError?.(err.message);
        console.error('Room listener error:', path, err);
      },
    );
  }

  // Local Demo Room subscription via storage + BroadcastChannel
  onUpdate(getLocalRoom(normalized));

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(ROOM_CHANNEL_NAME);
    channel.onmessage = (event) => {
      const payload = event.data as { type?: string; room?: FriendRoom };
      if (payload?.type === 'room_update' && payload.room?.code === normalized) {
        onUpdate(payload.room);
      }
    };
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === KEYS.LOCAL_ROOMS) {
      onUpdate(getLocalRoom(normalized));
    }
  };
  window.addEventListener('storage', onStorage);

  return () => {
    channel?.close();
    window.removeEventListener('storage', onStorage);
  };
}
