export type Category =
  | 'Grocery'
  | 'Food & Restaurants'
  | 'Technology'
  | 'Fashion'
  | 'Vehicles'
  | 'Lifestyle';

export const ALL_CATEGORIES: Category[] = [
  'Grocery',
  'Food & Restaurants',
  'Technology',
  'Fashion',
  'Vehicles',
  'Lifestyle',
];

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type IllustrationType =
  | 'tea'
  | 'rice'
  | 'oil'
  | 'flour'
  | 'milk'
  | 'spices'
  | 'sugar'
  | 'biscuits'
  | 'mango'
  | 'ghee'
  | 'water'
  | 'biryani'
  | 'karahi'
  | 'burger'
  | 'naan'
  | 'nihari'
  | 'samosa'
  | 'chai-cup'
  | 'lassi'
  | 'shawarma'
  | 'pizza'
  | 'kulfi'
  | 'smartphone'
  | 'earbuds'
  | 'laptop'
  | 'powerbank'
  | 'router'
  | 'smartwatch'
  | 'usb'
  | 'tv'
  | 'speaker'
  | 'kurta'
  | 'chappal'
  | 'lawn'
  | 'shawl'
  | 'sneakers'
  | 'bag'
  | 'sunglasses'
  | 'watch'
  | 'motorcycle'
  | 'hatchback'
  | 'sedan'
  | 'rickshaw'
  | 'helmet'
  | 'tyre'
  | 'fuel'
  | 'battery'
  | 'cricket'
  | 'solar'
  | 'ups'
  | 'fan'
  | 'perfume'
  | 'iron'
  | 'prayer-mat'
  | 'thermos'
  | 'gym';

export interface Question {
  id: string;
  name: string;
  brand: string;
  urduLabel?: string;
  spec: string;
  referencePricePkr: number;
  category: Category;
  difficulty: Difficulty;
  referenceDate: string;
  sourceInfo: string;
  region: string;
  illustrationType: IllustrationType;
  isDemoData: true;
}

export type GameMode = 'daily' | 'quick' | 'friends';

export type CategorySelection = Category | 'All';

export interface RoundAnswer {
  questionId: string;
  guessPkr: number | null;
  actualPricePkr: number;
  errorPct: number | null;
  points: number;
  timedOut: boolean;
  submittedAt: number;
  timeRemainingSec: number;
}

export type GamePhase = 'PLAYING' | 'REVEAL' | 'FINISHED';

export interface ActiveGameSession {
  sessionId: string;
  mode: GameMode;
  categoryFilter: CategorySelection;
  roomCode?: string;
  dailyDate?: string;
  questions: Question[];
  currentRoundIndex: number;
  phase: GamePhase;
  roundStartedAt: number;
  roundDeadlineAt: number;
  answers: RoundAnswer[];
  totalScore: number;
  totalErrorPct: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  city: string;
  isGuest: boolean;
  isOnlineVerified: boolean;
  email?: string;
  createdAt: number;
}

export interface GameHistoryEntry {
  id: string;
  uid: string;
  displayName: string;
  city: string;
  mode: GameMode;
  categoryFilter: CategorySelection;
  dailyDate?: string;
  roomCode?: string;
  totalScore: number;
  totalErrorPct: number;
  exactCount: number;
  rounds: RoundAnswer[];
  completedAt: number;
  isDemo: boolean;
}

export interface LeaderboardEntry {
  id: string;
  uid: string;
  displayName: string;
  city: string;
  mode: GameMode;
  dailyDate?: string;
  totalScore: number;
  totalErrorPct: number;
  completedAt: number;
  isDemo: boolean;
}

export interface RoomPlayer {
  uid: string;
  displayName: string;
  city: string;
  joinedAt: number;
  roundsCompleted: number;
  totalScore: number;
  totalErrorPct: number;
  finished: boolean;
}

export interface FriendRoom {
  code: string;
  hostUid: string;
  hostName: string;
  categoryFilter: CategorySelection;
  status: 'lobby' | 'playing' | 'finished';
  questionIds: string[];
  players: Record<string, RoomPlayer>;
  createdAt: number;
  updatedAt: number;
  isDemo: boolean;
}
