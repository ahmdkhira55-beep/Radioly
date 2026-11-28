import {
  ChatSession,
  DatabaseAdapter,
  DatabaseIntegrationMeta,
  ImageAnalysisRecord,
  SavedPosition,
  UserProfile,
} from './schema';

const STORAGE_KEYS = {
  profile: 'radioguide.v1.profile',
  savedPositions: 'radioguide.v1.saved_positions',
  savedAnalyses: 'radioguide.v1.saved_analyses',
  chatSessions: 'radioguide.v1.chat_sessions',
} as const;

const DEFAULT_USER_ID = 'local-student-1';

const DEFAULT_PROFILE: UserProfile = {
  id: DEFAULT_USER_ID,
  displayName: 'Student',
  role: 'student',
  academicLevel: 'Radiologic Technology — Year 2',
  preferredLanguage: 'en',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * LocalStorage repository implementing DatabaseAdapter.
 * Replace this implementation with a Firebase Firestore or Supabase Postgres
 * adapter without changing UI components.
 */
class LocalStorageRepository implements DatabaseAdapter {
  readonly meta: DatabaseIntegrationMeta = {
    activeDriver: 'local_storage',
    supportedCloudTargets: ['firebase_firestore', 'supabase_postgres'],
    schemaVersion: '1.0.0',
  };

  getUserProfile(): UserProfile {
    const stored = readJson<UserProfile | null>(STORAGE_KEYS.profile, null);
    if (!stored) {
      writeJson(STORAGE_KEYS.profile, DEFAULT_PROFILE);
      return DEFAULT_PROFILE;
    }
    const normalizedLang = stored.preferredLanguage === 'ar' ? 'ar' : 'en';
    if (stored.preferredLanguage !== normalizedLang) {
      const migrated = { ...stored, preferredLanguage: normalizedLang as 'en' | 'ar' };
      writeJson(STORAGE_KEYS.profile, migrated);
      return migrated;
    }
    return stored;
  }

  updateUserProfile(partial: Partial<UserProfile>): UserProfile {
    const current = this.getUserProfile();
    const updated: UserProfile = {
      ...current,
      ...partial,
      id: current.id,
      updatedAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.profile, updated);
    return updated;
  }

  getSavedPositions(): SavedPosition[] {
    return readJson<SavedPosition[]>(STORAGE_KEYS.savedPositions, []);
  }

  savePosition(
    position: Omit<SavedPosition, 'id' | 'userId' | 'savedAt'>
  ): SavedPosition {
    const existing = this.getSavedPositions();
    const duplicate = existing.find(
      (item) => item.projectionId === position.projectionId
    );
    if (duplicate) return duplicate;

    const record: SavedPosition = {
      ...position,
      id: generateId('pos'),
      userId: DEFAULT_USER_ID,
      savedAt: new Date().toISOString(),
    };
    writeJson(STORAGE_KEYS.savedPositions, [record, ...existing]);
    return record;
  }

  removeSavedPosition(projectionId: string): void {
    const filtered = this.getSavedPositions().filter(
      (item) => item.projectionId !== projectionId
    );
    writeJson(STORAGE_KEYS.savedPositions, filtered);
  }

  isPositionSaved(projectionId: string): boolean {
    return this.getSavedPositions().some(
      (item) => item.projectionId === projectionId
    );
  }

  getSavedAnalyses(): ImageAnalysisRecord[] {
    return readJson<ImageAnalysisRecord[]>(STORAGE_KEYS.savedAnalyses, []);
  }

  saveAnalysis(
    record: Omit<ImageAnalysisRecord, 'id' | 'userId' | 'createdAt'>
  ): ImageAnalysisRecord {
    const existing = this.getSavedAnalyses();
    const saved: ImageAnalysisRecord = {
      ...record,
      id: generateId('anl'),
      userId: DEFAULT_USER_ID,
      createdAt: new Date().toISOString(),
    };
    // Keep up to 12 recent analyses to stay comfortably within browser storage quota
    const next = [saved, ...existing].slice(0, 12);
    writeJson(STORAGE_KEYS.savedAnalyses, next);
    return saved;
  }

  removeAnalysis(analysisId: string): void {
    const filtered = this.getSavedAnalyses().filter(
      (item) => item.id !== analysisId
    );
    writeJson(STORAGE_KEYS.savedAnalyses, filtered);
  }

  getChatSessions(): ChatSession[] {
    return readJson<ChatSession[]>(STORAGE_KEYS.chatSessions, []);
  }

  saveChatSession(session: ChatSession): ChatSession {
    const existing = this.getChatSessions();
    const idx = existing.findIndex((s) => s.id === session.id);
    const updatedSession: ChatSession = {
      ...session,
      updatedAt: new Date().toISOString(),
    };
    const next =
      idx >= 0
        ? existing.map((s) => (s.id === session.id ? updatedSession : s))
        : [updatedSession, ...existing].slice(0, 20);
    writeJson(STORAGE_KEYS.chatSessions, next);
    return updatedSession;
  }

  deleteChatSession(sessionId: string): void {
    const filtered = this.getChatSessions().filter((s) => s.id !== sessionId);
    writeJson(STORAGE_KEYS.chatSessions, filtered);
  }

  clearAllUserData(): void {
    if (typeof window === 'undefined') return;
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  }
}

export const repository: DatabaseAdapter = new LocalStorageRepository();
