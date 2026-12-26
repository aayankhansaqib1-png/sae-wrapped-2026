const DB_NAME = 'sae-wrapped-2026-studio';
const DB_VERSION = 1;
const STORE_NAME = 'workspace';
const PROJECT_KEY = 'current';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB.'));
  });
}

export async function saveWorkspaceToIndexedDb(snapshot) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(
      {
        version: 1,
        savedAt: new Date().toISOString(),
        ...snapshot,
      },
      PROJECT_KEY
    );
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to save workspace to IndexedDB.'));
    };
  });
}

export async function loadWorkspaceFromIndexedDb() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(PROJECT_KEY);
    req.onsuccess = () => {
      db.close();
      resolve(req.result || null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error || new Error('Failed to load workspace from IndexedDB.'));
    };
  });
}

export function exportProjectJsonFile(snapshot) {
  const payload = {
    app: 'sae-uet-2026-wrapped-studio',
    version: 1,
    exportedAt: new Date().toISOString(),
    aspectRatio: snapshot.aspectRatio || 'post',
    slides: snapshot.slides,
    photos: snapshot.photos || {},
    photoAdjustments: snapshot.photoAdjustments || {},
    textStyles: snapshot.textStyles || {},
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sae-uet-2026-wrapped-project.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseProjectJsonFile(file) {
  const text = await file.text();
  const parsed = JSON.parse(text);

  if (!parsed || !Array.isArray(parsed.slides) || parsed.slides.length !== 7) {
    throw new Error('Invalid project file: expected 7 SAE Wrapped slides.');
  }

  return {
    aspectRatio: parsed.aspectRatio === 'story' ? 'story' : 'post',
    slides: parsed.slides,
    photos: parsed.photos && typeof parsed.photos === 'object' ? parsed.photos : {},
    photoAdjustments:
      parsed.photoAdjustments && typeof parsed.photoAdjustments === 'object'
        ? parsed.photoAdjustments
        : {},
    textStyles:
      parsed.textStyles && typeof parsed.textStyles === 'object'
        ? parsed.textStyles
        : {},
  };
}
