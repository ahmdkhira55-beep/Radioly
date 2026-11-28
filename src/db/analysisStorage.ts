import { ImageAnalysisRecord } from './schema';

const DB_NAME = 'radioguide_clinical_db';
const DB_VERSION = 1;
const STORE_NAME = 'image_analyses';
const LEGACY_LOCAL_STORAGE_KEY = 'radioguide.v1.saved_analyses';
const DEFAULT_USER_ID = 'local-student-1';

export type StorageBackendKind = 'indexeddb' | 'local_storage';

export class AnalysisStorageError extends Error {
  readonly code: 'QUOTA_EXCEEDED' | 'UNAVAILABLE' | 'READ_FAILED' | 'WRITE_FAILED' | 'DELETE_FAILED';

  constructor(
    code: AnalysisStorageError['code'],
    message: string
  ) {
    super(message);
    this.name = 'AnalysisStorageError';
    this.code = code;
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `anl_${crypto.randomUUID()}`;
  }
  return `anl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Computes a deterministic content fingerprint for an uploaded image data URL
 * so accidental duplicate saves of the same image & projection are prevented.
 */
export async function computeImageFingerprint(dataUrl: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const encoded = new TextEncoder().encode(dataUrl);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fall back to deterministic hash below
  }

  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  const step = Math.max(1, Math.floor(dataUrl.length / 4096));
  for (let i = 0; i < dataUrl.length; i += step) {
    const c = dataUrl.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + (i & 0xff);
    h2 = Math.imul(h2, 0x01000193);
  }
  return `${dataUrl.length.toString(16)}_${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}`;
}

function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbSupported()) {
      reject(
        new AnalysisStorageError(
          'UNAVAILABLE',
          'IndexedDB persistent storage is not available in this browser context.'
        )
      );
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
        store.createIndex('imageHash', 'imageHash', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        new AnalysisStorageError(
          'UNAVAILABLE',
          request.error?.message || 'Unable to open persistent analysis database.'
        )
      );
    request.onblocked = () =>
      reject(
        new AnalysisStorageError(
          'UNAVAILABLE',
          'Persistent analysis database upgrade is blocked by another open tab.'
        )
      );
  });
}

function readLegacyLocalStorage(): ImageAnalysisRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LEGACY_LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ImageAnalysisRecord[]) : [];
  } catch {
    return [];
  }
}

function clearLegacyLocalStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LEGACY_LOCAL_STORAGE_KEY);
  } catch {
    // Ignore cleanup errors
  }
}

function getAllFromStore(db: IDBDatabase): Promise<ImageAnalysisRecord[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = Array.isArray(req.result) ? (req.result as ImageAnalysisRecord[]) : [];
      items.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      resolve(items);
    };
    req.onerror = () =>
      reject(
        new AnalysisStorageError(
          'READ_FAILED',
          req.error?.message || 'Failed to read saved analyses from storage.'
        )
      );
  });
}

function putRecordInStore(db: IDBDatabase, record: ImageAnalysisRecord): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(record);
    req.onerror = () => {
      const errName = req.error?.name ?? '';
      if (errName === 'QuotaExceededError') {
        reject(
          new AnalysisStorageError(
            'QUOTA_EXCEEDED',
            'Device storage quota exceeded. Please delete older analyses to free space.'
          )
        );
      } else {
        reject(
          new AnalysisStorageError(
            'WRITE_FAILED',
            req.error?.message || 'Failed to save analysis record.'
          )
        );
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => {
      const errName = tx.error?.name ?? '';
      if (errName === 'QuotaExceededError') {
        reject(
          new AnalysisStorageError(
            'QUOTA_EXCEEDED',
            'Device storage quota exceeded. Please delete older analyses to free space.'
          )
        );
      } else {
        reject(
          new AnalysisStorageError(
            'WRITE_FAILED',
            tx.error?.message || 'Database transaction failed while saving analysis.'
          )
        );
      }
    };
  });
}

function deleteRecordFromStore(db: IDBDatabase, id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(
        new AnalysisStorageError(
          'DELETE_FAILED',
          tx.error?.message || 'Failed to delete analysis from storage.'
        )
      );
  });
}

function clearStore(db: IDBDatabase): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(
        new AnalysisStorageError(
          'DELETE_FAILED',
          tx.error?.message || 'Failed to clear analysis history.'
        )
      );
  });
}

export async function loadAnalysisHistory(): Promise<{
  records: ImageAnalysisRecord[];
  backend: StorageBackendKind;
}> {
  const db = await openDatabase();
  try {
    let records = await getAllFromStore(db);

    // One-time seamless migration from legacy localStorage array into IndexedDB
    const legacy = readLegacyLocalStorage();
    if (legacy.length > 0) {
      const existingIds = new Set(records.map((r) => r.id));
      for (const item of legacy) {
        if (!existingIds.has(item.id)) {
          const hash = item.imageHash ?? (await computeImageFingerprint(item.imageDataUrl));
          await putRecordInStore(db, { ...item, imageHash: hash });
        }
      }
      clearLegacyLocalStorage();
      records = await getAllFromStore(db);
    }

    return { records, backend: 'indexeddb' };
  } finally {
    db.close();
  }
}

export interface SaveAnalysisInput
  extends Omit<ImageAnalysisRecord, 'id' | 'userId' | 'createdAt'> {}

export async function saveAnalysisToHistory(input: SaveAnalysisInput): Promise<{
  record: ImageAnalysisRecord;
  isDuplicate: boolean;
}> {
  const imageHash = input.imageHash ?? (await computeImageFingerprint(input.imageDataUrl));
  const db = await openDatabase();

  try {
    const existing = await getAllFromStore(db);
    const normalizedProjection = input.analysis.identifiedProjection.value
      .trim()
      .toLowerCase();

    const duplicate = existing.find((item) => {
      const sameHash = item.imageHash ? item.imageHash === imageHash : item.imageDataUrl === input.imageDataUrl;
      if (!sameHash) return false;
      const itemProj = item.analysis.identifiedProjection.value
        .trim()
        .toLowerCase();
      return (
        itemProj === normalizedProjection &&
        item.analysis.detectedImageType === input.analysis.detectedImageType
      );
    });

    if (duplicate) {
      return { record: duplicate, isDuplicate: true };
    }

    const saved: ImageAnalysisRecord = {
      ...input,
      imageHash,
      id: generateId(),
      userId: DEFAULT_USER_ID,
      createdAt: new Date().toISOString(),
    };

    await putRecordInStore(db, saved);
    return { record: saved, isDuplicate: false };
  } finally {
    db.close();
  }
}

export async function deleteAnalysisFromHistory(id: string): Promise<void> {
  const db = await openDatabase();
  try {
    await deleteRecordFromStore(db, id);
  } finally {
    db.close();
  }
}

export async function clearAnalysisHistory(): Promise<void> {
  clearLegacyLocalStorage();
  if (!isIndexedDbSupported()) return;
  const db = await openDatabase();
  try {
    await clearStore(db);
  } finally {
    db.close();
  }
}
