import type {
  Attempt,
  Child,
  ChildSettings,
  ChildStats,
  LevelProgress,
  SessionSummary,
  WordProgress,
} from './models';

export interface AuthService {
  signUp(email: string, password: string, fullName: string): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  getUserId(): Promise<string | null>;
  onAuthChange(cb: (userId: string | null) => void): () => void;
}

export interface ChildRepo {
  list(): Promise<Child[]>;
  create(
    input: Omit<Child, 'id' | 'parentId' | 'createdAt'>,
    settings: Omit<ChildSettings, 'childId'>,
  ): Promise<Child>;
  update(id: string, patch: Partial<Child>): Promise<Child>;
  remove(id: string): Promise<void>;
}

export interface SettingsRepo {
  get(childId: string): Promise<ChildSettings>;
  update(childId: string, patch: Partial<ChildSettings>): Promise<ChildSettings>;
}

export interface ProgressRepo {
  startSession(childId: string): Promise<string>; // returns sessionId
  logAttempt(a: Omit<Attempt, 'id' | 'createdAt'>): Promise<void>;
  endSession(summary: SessionSummary): Promise<void>;
  getWordProgress(childId: string): Promise<WordProgress[]>;
  getLevelProgress(childId: string): Promise<LevelProgress[]>;
  getStats(childId: string): Promise<ChildStats>;
  resetChild(childId: string): Promise<void>;
}

export interface TtsService {
  speak(text: string, opts?: { rate?: number; onDone?: () => void }): Promise<void>; // resolves when finished
  speakSyllables(syllables: string[], opts?: { rate?: number }): Promise<void>;
  stop(): void;
}

export interface SttService {
  isAvailable(): Promise<{ onDevice: boolean; online: boolean }>;
  requestPermission(): Promise<boolean>;
  listen(opts: {
    targetWord: string;
    timeoutMs?: number;
  }): Promise<{ transcripts: string[]; durationMs: number }>;
  onVolume(cb: (v: number) => void): () => void; // live mic level for UI + frustration
  calibrate(durationMs: number): Promise<{ baselineVolume: number }>;
  stop(): void;
}

export interface Services {
  auth: AuthService;
  children: ChildRepo;
  settings: SettingsRepo;
  progress: ProgressRepo;
  tts: TtsService;
  stt: SttService;
}
