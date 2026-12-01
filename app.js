'use strict';

/* ============================================================
   AMRAP KB — biblioteca personal de AMRAP y rondas con pesa rusa
   ============================================================ */

const APP_VERSION = '1.0.0';
const DB_NAME = 'amrap-kb';
const DB_VERSION = 1;
const SESSION_KEY = 'amrap-kb.session.v1';
const EX_LAYOUT_KEY = 'amrap-kb.exLayout';
const BACKUP_DAYS = 14;
const SNOOZE_DAYS = 3;
const MAX_SOURCE_LENGTH = 2000;
const MAX_NOTE_LENGTH = 4000;
const REST_MS = 2 * 60 * 1000; // Descanso entre rondas (formato Rondas)
// Si la app pasa más de esto en segundo plano, ese hueco no cuenta como tiempo de entreno.
const ACTIVE_GAP_MS = 10 * 60 * 1000;
const MAX_MOVEMENTS = 30;

const SEED_MOVEMENTS = [
  'Swing', 'Clean', 'Clean & press', 'Snatch', 'Thruster', 'Goblet squat',
  'Front squat', 'Push press', 'Row', 'Deadlift', 'High pull', 'Turkish get-up',
  'Figure 8', 'Windmill', 'Halo', 'Suitcase carry', 'Rack hold', 'Air squat'
];

/* ---------- Iconos ---------- */

const ICONS = {
  list: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  grid: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  back: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  plus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  gear: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  star: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.4l-5.8 3.06 1.1-6.46-4.69-4.58 6.49-.94L12 2.6z"/></svg>',
  trash: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>',
  edit: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
  close: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
  external: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>',
  up: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>',
  down: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  chevron: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  search: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
  play: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.8-6.8c.7-.4.7-1.4 0-1.8L9.6 4.3c-.7-.4-1.6.1-1.6.9z"/></svg>',
  info: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  download: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>',
  upload: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 8l5-5 5 5"/><path d="M12 3v12"/></svg>',
  install: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M12 18h.01"/></svg>',
  kettlebell: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 8.2V6.5a2.8 2.8 0 0 1 5.6 0v1.7"/><path d="M7.6 8.2h8.8a4 4 0 0 1 4 4v4.9a4 4 0 0 1-4 4H7.6a4 4 0 0 1-4-4v-4.9a4 4 0 0 1 4-4z"/></svg>'
};

/* ---------- Utilidades ---------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ESC_MAP[char]);
}

function uid() {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  } catch (_) { /* sigue */ }
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function clampInt(value, min, max) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function fmtClock(totalSeconds) {
  const total = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function fmtDate(timestamp, forceYear = false) {
  const date = new Date(Number(timestamp));
  if (Number.isNaN(date.getTime())) return '—';
  const options = { day: 'numeric', month: 'short' };
  if (forceYear || date.getFullYear() !== new Date().getFullYear()) options.year = 'numeric';
  return new Intl.DateTimeFormat('es-ES', options).format(date);
}

function fmtKg(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  const formatted = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(n);
  return `${formatted} kg`;
}

function minutesOf(routine) {
  return Math.max(1, Math.round((routine.timeCapSec || 0) / 60));
}

function badgeLabel(routine) {
  return routine.format === 'amrap'
    ? `AMRAP · ${minutesOf(routine)} min`
    : `${routine.targetRounds} rondas`;
}

function shortFormatLabel(routine) {
  return routine.format === 'amrap'
    ? `${minutesOf(routine)} min`
    : `${routine.targetRounds} rondas`;
}

function autoName(draft) {
  const prefix = draft.format === 'amrap'
    ? (Number(draft.timeCapMin) > 0 ? `${Math.round(Number(draft.timeCapMin))} min` : 'AMRAP')
    : (Number(draft.targetRounds) > 0 ? `${Math.round(Number(draft.targetRounds))} rondas` : 'Rondas');
  const names = (draft.movements || [])
    .map((movement) => String(movement.name || '').trim())
    .filter(Boolean);
  return names.length ? `${prefix} · ${names.join(', ')}` : prefix;
}

function normalizeUrl(raw) {
  let value = String(raw || '').trim();
  if (!value) return '';
  if (!/^https?:\/\//i.test(value)) value = 'https://' + value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.href;
  } catch (_) {
    return null;
  }
}

function safeUrl(raw) {
  const value = String(raw || '').trim();
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.href;
  } catch (_) {
    return '';
  }
}

function numOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function daysSince(timestamp) {
  const n = Number(timestamp);
  if (!Number.isFinite(n)) return 0;
  return Math.floor((Date.now() - n) / 86400000);
}

function vibrate(pattern) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (_) { /* silencio */ }
}

let toastTimer = null;
function toast(message) {
  const root = $('#toast-root');
  if (!root) return;
  const element = document.createElement('div');
  element.className = 'toast';
  element.textContent = message;
  root.appendChild(element);
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    element.remove();
  }, 2800);
}

function downloadFile(filename, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/* ---------- IndexedDB ---------- */

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('routines')) {
        db.createObjectStore('routines', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('results')) {
        const store = db.createObjectStore('results', { keyPath: 'id' });
        store.createIndex('routineId', 'routineId');
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

async function idbGetAll(storeName) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName).objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

async function idbPut(storeName, value) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    transaction.objectStore(storeName).put(value);
    transaction.oncomplete = () => resolve(value);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function idbDelete(storeName, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    transaction.objectStore(storeName).delete(key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function deleteRoutineCascade(routineId) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['routines', 'results'], 'readwrite');
    transaction.objectStore('routines').delete(routineId);
    const index = transaction.objectStore('results').index('routineId');
    const cursorRequest = index.openKeyCursor(IDBKeyRange.only(routineId));
    cursorRequest.onsuccess = () => {
      const cursor = cursorRequest.result;
      if (!cursor) return;
      transaction.objectStore('results').delete(cursor.primaryKey);
      cursor.continue();
    };
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function replaceDatabase(routines, results, metaRows) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['routines', 'results', 'meta'], 'readwrite');
    const routineStore = transaction.objectStore('routines');
    const resultStore = transaction.objectStore('results');
    const metaStore = transaction.objectStore('meta');
    routineStore.clear();
    resultStore.clear();
    metaStore.clear();
    routines.forEach((routine) => routineStore.put(routine));
    results.forEach((result) => resultStore.put(result));
    metaRows.forEach((row) => metaStore.put(row));
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

/* ---------- Estado ---------- */

const state = {
  routines: [],
  results: [],
  meta: {},
  query: '',
  formatFilter: 'all',
  favoritesOnly: false,
  durationFilter: 0,
  deferredPrompt: null,
  swReg: null,
  reloading: false,
  dataLoaded: false,
  route: { name: '', id: '' },
  viewCleanup: null
};

let session = null;
let formState = null;
let trainTimerId = null;
let wakeLock = null;
let wakeLockPending = null;
let wakeLockWarned = false;
let sheetEscHandler = null;

/* ---------- Acceso a datos ---------- */

async function loadData() {
  const [routines, results, metaRows] = await Promise.all([
    idbGetAll('routines'),
    idbGetAll('results'),
    idbGetAll('meta')
  ]);
  state.routines = routines;
  state.results = results;
  state.meta = Object.fromEntries(metaRows.map((row) => [row.key, row.value]));
  state.dataLoaded = true;
}

async function reloadData() {
  await loadData();
  validateSession();
}

function routineById(id) {
  return state.routines.find((routine) => routine.id === id) || null;
}

function resultsFor(routineId) {
  return state.results
    .filter((result) => result.routineId === routineId)
    .sort((a, b) => (b.date || 0) - (a.date || 0));
}

function bestMark(routine, results) {
  if (!results.length) return null;
  if (routine.format === 'amrap') {
    return {
      type: 'amrap',
      rounds: Math.max(...results.map((result) => Number(result.rounds) || 0))
    };
  }
  const target = Number(routine.targetRounds) || 0;
  const completed = results.filter((result) => {
    const resultTarget = Number(result.targetRounds) || target;
    return (Number(result.rounds) || 0) >= resultTarget;
  });
  if (!completed.length) return null;
  const times = completed.map((result) => Number(result.durationSec)).filter((sec) => sec > 0);
  return {
    type: 'rounds',
    count: completed.length,
    last: completed[0].date || null,
    bestTimeSec: times.length ? Math.min(...times) : null
  };
}

async function setMeta(key, value) {
  await idbPut('meta', { key, value });
  state.meta[key] = value;
}

/* ---------- Sesión de entrenamiento ---------- */

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    if (!parsed.routineId || !['amrap', 'rounds'].includes(parsed.format)) return;
    if (!['active', 'finished'].includes(parsed.status)) return;
    session = parsed;
  } catch (_) {
    session = null;
  }
}

function persistSession() {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch (_) { /* sin almacenamiento, seguimos en memoria */ }
}

function clearSession() {
  session = null;
  persistSession();
}

function validateSession() {
  if (session && !routineById(session.routineId)) clearSession();
}

function startSession(routine) {
  const movements = routine.movements.map((movement) => ({
    name: movement.name,
    reps: movement.reps,
    weightKg: movement.weightKg != null ? movement.weightKg : (routine.weightKg ?? null)
  }));
  session = {
    routineId: routine.id,
    name: routine.name,
    format: routine.format,
    timeCapSec: routine.format === 'amrap' ? routine.timeCapSec : null,
    targetRounds: routine.format === 'rounds' ? routine.targetRounds : null,
    movements,
    rounds: 0,
    startedAt: Date.now(),
    finishedAt: null,
    status: 'active',
    paused: false,
    deadline: null,
    remainingMs: null,
    // Tiempo activo: solo cuenta con la pantalla de entreno abierta.
    activeMs: 0,
    segStart: null,
    hiddenAt: null,
    durationSec: null
  };
  if (routine.format === 'amrap') {
    session.remainingMs = routine.timeCapSec * 1000;
    session.deadline = Date.now() + session.remainingMs;
  }
  persistSession();
}

/* ---------- Tiempo activo ---------- */

function closeActiveSegment(endAt) {
  if (!session || !session.segStart) return;
  session.activeMs = (Number(session.activeMs) || 0) + Math.max(0, endAt - session.segStart);
  session.segStart = null;
  session.hiddenAt = null;
}

// Si la app estuvo oculta demasiado tiempo, el segmento se cierra cuando se ocultó.
function activeSegmentEnd(now) {
  if (session?.hiddenAt && now - session.hiddenAt > ACTIVE_GAP_MS) return session.hiddenAt;
  return now;
}

function syncActiveTime() {
  if (!session || session.status !== 'active' || typeof session.activeMs !== 'number') return;
  const now = Date.now();
  const onTrain = state.route.name === 'train' && state.route.id === session.routineId;
  const visible = document.visibilityState === 'visible';
  const before = JSON.stringify([session.activeMs, session.segStart, session.hiddenAt]);

  if (session.segStart && session.hiddenAt && visible) {
    if (now - session.hiddenAt > ACTIVE_GAP_MS) closeActiveSegment(session.hiddenAt);
    else session.hiddenAt = null;
  }
  if (session.segStart && !onTrain) closeActiveSegment(activeSegmentEnd(now));
  if (session.segStart && !visible && !session.hiddenAt) session.hiddenAt = now;
  if (!session.segStart && onTrain && visible) {
    session.segStart = now;
    session.hiddenAt = null;
  }

  if (JSON.stringify([session.activeMs, session.segStart, session.hiddenAt]) !== before) persistSession();
}

function sessionActiveMs(s = session) {
  if (!s || typeof s.activeMs !== 'number') return null;
  return s.activeMs + (s.segStart ? Math.max(0, Date.now() - s.segStart) : 0);
}

function sessionRemainingMs(s = session) {
  if (!s) return 0;
  if (s.paused) return Math.max(0, Number(s.remainingMs) || 0);
  return Math.max(0, (Number(s.deadline) || 0) - Date.now());
}

function sessionIsExpired(s = session) {
  return Boolean(
    s &&
    s.status === 'active' &&
    s.format === 'amrap' &&
    !s.paused &&
    sessionRemainingMs(s) <= 0
  );
}

/* ---------- Wake Lock ---------- */

// La pantalla se mantiene encendida mientras estás en la vista de entreno
// (AMRAP o Rondas, en marcha, en pausa o guardando el resultado).
function wakeLockWanted() {
  return state.route.name === 'train' && !!session && document.visibilityState === 'visible';
}

function warnWakeLock(error) {
  if (wakeLockWarned) return;
  wakeLockWarned = true;
  console.warn('Wake Lock no disponible:', error);
  toast('No se puede mantener la pantalla encendida. Revisa el ahorro de batería.');
}

async function requestWakeLock() {
  if (!wakeLockWanted()) return;
  if (wakeLock || wakeLockPending) return;
  if (!('wakeLock' in navigator)) {
    warnWakeLock(new Error('API no soportada'));
    return;
  }
  wakeLockPending = navigator.wakeLock.request('screen');
  try {
    const lock = await wakeLockPending;
    if (!wakeLockWanted()) {
      lock.release().catch(() => {});
      return;
    }
    wakeLock = lock;
    wakeLockWarned = false;
    lock.addEventListener('release', () => {
      // Si lo suelta el sistema (no nosotros) y aún lo necesitamos, se pide de nuevo.
      if (wakeLock !== lock) return;
      wakeLock = null;
      setTimeout(requestWakeLock, 1000);
    });
  } catch (error) {
    warnWakeLock(error);
  } finally {
    wakeLockPending = null;
  }
}

function releaseWakeLock() {
  const lock = wakeLock;
  wakeLock = null;
  if (lock) lock.release().catch(() => {});
}

/* ---------- Router ---------- */

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  return { name: parts[0] || '', id: parts[1] || '' };
}

async function router() {
  closeSheet();
  if (state.viewCleanup) {
    const cleanup = state.viewCleanup;
    state.viewCleanup = null;
    try { cleanup(); } catch (error) { console.error(error); }
  }
  stopTrainTimer();
  releaseWakeLock();

  state.route = parseRoute();
  syncActiveTime();
  window.scrollTo(0, 0);

  if (!state.dataLoaded) {
    try {
      await loadData();
    } catch (error) {
      console.error(error);
      $('#app').innerHTML = `
        <div class="view">
          <div class="empty">
            <div class="empty-icon">${ICONS.info || ''}</div>
            <h2>No se pudo abrir la base de datos</h2>
            <p>Prueba a recargar la página. Si el problema continúa, revisa que el navegador permita almacenamiento local.</p>
          </div>
        </div>`;
      return;
    }
  }

  const route = state.route;
  switch (route.name) {
    case '':
      renderLibrary();
      break;
    case 'new':
      renderForm(null);
      break;
    case 'edit':
      renderForm(route.id);
      break;
    case 'routine':
      renderDetail(route.id);
      break;
    case 'train':
      renderTraining(route.id);
      break;
    case 'settings':
      renderSettings();
      break;
    default:
      location.hash = '#/';
      break;
  }
}

function go(hash) {
  if (location.hash === hash) router();
  else location.hash = hash;
}

/* ---------- Biblioteca ---------- */

function filteredRoutines() {
  let list = [...state.routines];
  const query = state.query.trim().toLowerCase();

  if (query) {
    list = list.filter((routine) =>
      String(routine.name || '').toLowerCase().includes(query) ||
      routine.movements.some((movement) => String(movement.name || '').toLowerCase().includes(query))
    );
  }
  if (state.formatFilter !== 'all') {
    list = list.filter((routine) => routine.format === state.formatFilter);
  }
  if (state.favoritesOnly) {
    list = list.filter((routine) => routine.favorite);
  }
  if (state.durationFilter) {
    list = list.filter((routine) =>
      routine.format === 'amrap' && routine.timeCapSec <= state.durationFilter * 60
    );
  }

  list.sort((a, b) => {
    if (Boolean(b.favorite) !== Boolean(a.favorite)) return b.favorite ? 1 : -1;
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });
  return list;
}

function sessionBannerHTML() {
  if (!session) return '';
  const routine = routineById(session.routineId);
  if (!routine) {
    clearSession();
    return '';
  }
  const finished = session.status === 'finished' || sessionIsExpired();
  const progress = session.format === 'rounds'
    ? `${session.rounds} / ${session.targetRounds} rondas`
    : `${session.rounds} rondas`;
  const title = finished
    ? (session.format === 'amrap' ? 'AMRAP terminado' : 'Sesión completada')
    : session.paused
      ? 'Entrenamiento en pausa'
      : 'Entrenamiento en curso';

  return `
    <div class="banner banner-session">
      <div class="banner-body">
        <strong>${esc(title)}</strong>
        <div class="banner-sub">${esc(session.name)} · ${esc(progress)}</div>
      </div>
      <button class="btn ${finished ? 'btn-primary' : 'btn-secondary'} btn-sm" data-action="resume-session">
        ${finished ? 'Guardar' : 'Continuar'}
      </button>
      <button class="icon-btn" data-action="banner-discard" aria-label="Descartar entrenamiento">${ICONS.trash}</button>
    </div>`;
}

function backupBannerHTML() {
  if (!state.routines.length) return '';
  if ((Number(state.meta.backupSnoozeUntil) || 0) > Date.now()) return '';

  const oldest = state.routines.reduce((min, routine) => {
    const created = Number(routine.createdAt);
    return Math.min(min, Number.isFinite(created) ? created : Date.now());
  }, Date.now());
  const reference = Number(state.meta.lastBackupAt) || oldest;
  const days = daysSince(reference);
  if (days < BACKUP_DAYS) return '';

  return `
    <div class="banner banner-backup">
      <div class="banner-body">
        <strong>Copia de seguridad</strong>
        <div class="banner-sub">${days} días sin exportar.</div>
      </div>
      <button class="btn btn-secondary btn-sm" data-action="backup-now">Exportar</button>
      <button class="icon-btn" data-action="backup-snooze" aria-label="Recordar más tarde">${ICONS.close}</button>
    </div>`;
}

function routineCardHTML(routine) {
  const results = resultsFor(routine.id);
  const best = bestMark(routine, results);
  const movementText = routine.movements
    .map((movement) => `${movement.reps} ${movement.name}`)
    .join(' · ');

  const metaParts = [];
  if (routine.weightKg) metaParts.push(fmtKg(routine.weightKg));
  metaParts.push(`${routine.movements.length} ${routine.movements.length === 1 ? 'movimiento' : 'movimientos'}`);

  let foot = routine.format === 'rounds' ? 'Sin completar' : 'Sin resultados';
  if (best?.type === 'amrap') {
    foot = `Mejor <span class="best">${best.rounds} ${best.rounds === 1 ? 'ronda' : 'rondas'}</span>`;
  } else if (best?.type === 'rounds') {
    foot = `Completada <span class="best">${best.count} ${best.count === 1 ? 'vez' : 'veces'}</span> · ${best.bestTimeSec
      ? `mejor <span class="best">${fmtClock(best.bestTimeSec)}</span>`
      : esc(fmtDate(best.last))}`;
  }

  return `
    <article class="routine-card">
      <a class="routine-link" href="#/routine/${esc(routine.id)}">
        <div class="card-top">
          <span class="badge ${routine.format === 'amrap' ? 'badge-accent' : ''}">${esc(badgeLabel(routine))}</span>
          <span class="routine-name">${esc(routine.name)}</span>
        </div>
        <div class="routine-meta">${esc(metaParts.join(' · '))}</div>
        <div class="routine-moves">${esc(movementText)}</div>
        <div class="routine-foot">${foot}</div>
      </a>
      <button class="star-btn ${routine.favorite ? 'on' : ''}" data-action="toggle-fav" data-id="${esc(routine.id)}"
        aria-label="${routine.favorite ? 'Quitar de favoritas' : 'Marcar como favorita'}"
        aria-pressed="${Boolean(routine.favorite)}">${ICONS.star}</button>
    </article>`;
}

function routineListHTML(list) {
  if (!state.routines.length) {
    return `
      <div class="empty">
        <div class="empty-icon">${ICONS.kettlebell}</div>
        <h2>Aún no hay rutinas</h2>
        <p>Guarda aquí los AMRAP y las rondas con pesa rusa que veas en redes. Los tendrás a mano durante el entrenamiento.</p>
        <button class="btn btn-primary" data-action="go-new">${ICONS.plus} Añadir la primera</button>
      </div>`;
  }
  if (!list.length) {
    return `
      <div class="empty">
        <div class="empty-icon">${ICONS.search}</div>
        <h2>No hay rutinas que coincidan</h2>
        <p>Prueba con otro movimiento, cambia el filtro o quita la búsqueda.</p>
        <button class="btn btn-secondary" data-action="clear-filters">Limpiar filtros</button>
      </div>`;
  }
  return `<div class="cards">${list.map(routineCardHTML).join('')}</div>`;
}

function filtersHTML() {
  return `
    <button class="chip ${state.formatFilter === 'all' && !state.favoritesOnly && !state.durationFilter ? 'active' : ''}" data-action="filter-all">Todas</button>
    <button class="chip ${state.formatFilter === 'amrap' ? 'active' : ''}" data-action="filter-amrap">AMRAP</button>
    <button class="chip ${state.formatFilter === 'rounds' ? 'active' : ''}" data-action="filter-rounds">Rondas</button>
    <button class="chip ${state.favoritesOnly ? 'active' : ''}" data-action="filter-favs">${ICONS.star} Favoritas</button>
    <div class="select-wrap">
      <select id="duration-filter" aria-label="Filtrar por duración de AMRAP">
        <option value="0" ${state.durationFilter === 0 ? 'selected' : ''}>Duración</option>
        <option value="10" ${state.durationFilter === 10 ? 'selected' : ''}>≤ 10 min</option>
        <option value="20" ${state.durationFilter === 20 ? 'selected' : ''}>≤ 20 min</option>
        <option value="30" ${state.durationFilter === 30 ? 'selected' : ''}>≤ 30 min</option>
      </select>
      ${ICONS.chevron}
    </div>`;
}

function renderLibrary() {
  validateSession();
  const list = filteredRoutines();
  const app = $('#app');
  app.innerHTML = `
    <div class="view">
      <header class="appbar">
        <div class="logo">AMRAP <b>KB</b></div>
        <div class="spacer"></div>
        <button class="icon-btn" data-action="go-settings" aria-label="Ajustes">${ICONS.gear}</button>
        <button class="icon-btn accent" data-action="go-new" aria-label="Nueva rutina">${ICONS.plus}</button>
      </header>
      <div class="lib">
        ${sessionBannerHTML()}
        ${backupBannerHTML()}
        <div class="lib-top">
          <div class="search">
            ${ICONS.search}
            <input id="search-input" type="search" placeholder="Buscar rutina o movimiento" autocomplete="off"
              value="${esc(state.query)}" aria-label="Buscar rutina o movimiento">
          </div>
          <div class="filters" id="filters">${filtersHTML()}</div>
        </div>
        <div id="routine-list">${routineListHTML(list)}</div>
      </div>
    </div>`;

  state.viewCleanup = () => {
    state.viewCleanup = null;
  };

  const search = $('#search-input');
  if (search) {
    const applySearch = () => {
      state.query = search.value;
      refreshRoutineList();
    };
    search.addEventListener('input', applySearch);
    search.addEventListener('search', applySearch);
  }
  const duration = $('#duration-filter');
  if (duration) {
    duration.addEventListener('change', () => {
      state.durationFilter = Number(duration.value) || 0;
      refreshRoutineList();
    });
  }
}

function refreshRoutineList() {
  const list = filteredRoutines();
  const container = $('#routine-list');
  if (container) container.innerHTML = routineListHTML(list);
  syncFilters();
}

function syncFilters() {
  const filters = $('#filters');
  if (!filters) return;
  const all = filters.querySelector('[data-action="filter-all"]');
  const amrap = filters.querySelector('[data-action="filter-amrap"]');
  const rounds = filters.querySelector('[data-action="filter-rounds"]');
  const favs = filters.querySelector('[data-action="filter-favs"]');
  if (all) all.classList.toggle('active', state.formatFilter === 'all' && !state.favoritesOnly && !state.durationFilter);
  if (amrap) amrap.classList.toggle('active', state.formatFilter === 'amrap');
  if (rounds) rounds.classList.toggle('active', state.formatFilter === 'rounds');
  if (favs) favs.classList.toggle('active', state.favoritesOnly);
  const select = $('#duration-filter');
  if (select) select.value = String(state.durationFilter);
}

async function toggleFavorite(id) {
  const routine = routineById(id);
  if (!routine) return;
  routine.favorite = !routine.favorite;
  routine.updatedAt = Date.now();
  await idbPut('routines', routine);

  if (state.route.name === '' || state.route.name === 'settings') {
    refreshRoutineList();
  } else if (state.route.name === 'routine' && state.route.id === id) {
    const button = $('.appbar [data-action="toggle-fav"]');
    if (button) {
      button.classList.toggle('on', Boolean(routine.favorite));
      button.setAttribute('aria-pressed', String(Boolean(routine.favorite)));
      button.setAttribute('aria-label', routine.favorite ? 'Quitar de favoritas' : 'Marcar como favorita');
    }
  }
}

async function clearFilters() {
  state.query = '';
  state.formatFilter = 'all';
  state.favoritesOnly = false;
  state.durationFilter = 0;
  renderLibrary();
}

/* ---------- Detalle ---------- */

/* Evolución del tiempo (formato Rondas): una serie, de la sesión más antigua a la más reciente. */
function durationChartHTML(results) {
  const points = results
    .filter((result) => Number(result.durationSec) > 0)
    .sort((a, b) => (a.date || 0) - (b.date || 0))
    .slice(-20);
  if (points.length < 2) return '';

  const W = 320;
  const H = 120;
  const pad = { top: 12, right: 12, bottom: 20, left: 40 };
  const secs = points.map((p) => p.durationSec);
  let min = Math.min(...secs);
  let max = Math.max(...secs);
  const span = Math.max(30, max - min);
  min = Math.max(0, min - span * 0.15);
  max = max + span * 0.15;
  const x = (i) => pad.left + (i * (W - pad.left - pad.right)) / (points.length - 1);
  // Menos tiempo = más abajo.
  const y = (sec) => H - pad.bottom - ((sec - min) * (H - pad.top - pad.bottom)) / (max - min);
  const best = Math.min(...secs);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.durationSec).toFixed(1)}`).join(' ');
  const ticks = [min + (max - min) * 0.1, (min + max) / 2, max - (max - min) * 0.1];

  return `
    <figure class="dur-chart">
      <figcaption>Tiempo por sesión <span>· más abajo es mejor</span></figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del tiempo en las últimas ${points.length} sesiones">
        ${ticks.map((t) => `
          <line class="grid" x1="${pad.left}" x2="${W - pad.right}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}"/>
          <text class="axis" x="${pad.left - 6}" y="${(y(t) + 3).toFixed(1)}" text-anchor="end">${fmtClock(t)}</text>`).join('')}
        <text class="axis" x="${pad.left}" y="${H - 4}" text-anchor="start">${esc(fmtDate(points[0].date))}</text>
        <text class="axis" x="${W - pad.right}" y="${H - 4}" text-anchor="end">${esc(fmtDate(points[points.length - 1].date))}</text>
        <path class="line" d="${path}"/>
        ${points.map((p, i) => `
          <g class="pt${p.durationSec === best ? ' best' : ''}" tabindex="0" data-tip="${esc(fmtDate(p.date))} · ${fmtClock(p.durationSec)}">
            <circle class="hit" cx="${x(i).toFixed(1)}" cy="${y(p.durationSec).toFixed(1)}" r="12"/>
            <circle class="dot" cx="${x(i).toFixed(1)}" cy="${y(p.durationSec).toFixed(1)}" r="4"/>
            <title>${esc(fmtDate(p.date))}: ${fmtClock(p.durationSec)}</title>
          </g>`).join('')}
      </svg>
      <div class="dur-tip" id="dur-tip" hidden></div>
    </figure>`;
}

function showDurTip(event) {
  const chart = event.target.closest?.('.dur-chart');
  const tip = chart?.querySelector('.dur-tip');
  document.querySelectorAll('.dur-chart .pt.on').forEach((el) => el.classList.remove('on'));
  if (!tip) {
    document.querySelectorAll('.dur-tip').forEach((el) => { el.hidden = true; });
    return;
  }
  const point = event.target.closest('.pt');
  if (!point) {
    tip.hidden = true;
    return;
  }
  point.classList.add('on');
  const dot = point.querySelector('.dot').getBoundingClientRect();
  const box = chart.getBoundingClientRect();
  tip.textContent = point.dataset.tip;
  tip.hidden = false;
  const half = tip.offsetWidth / 2;
  const left = Math.min(Math.max(dot.left + dot.width / 2 - box.left, half + 4), box.width - half - 4);
  tip.style.left = `${left}px`;
  tip.style.top = `${dot.top - box.top - 6}px`;
}

function renderDetail(id) {
  const routine = routineById(id);
  if (!routine) {
    toast('Esa rutina ya no existe.');
    go('#/');
    return;
  }

  const results = resultsFor(id);
  const best = bestMark(routine, results);
  const source = safeUrl(routine.sourceUrl);

  const movementRows = routine.movements.map((movement, index) => {
    const override = movement.weightKg != null ? fmtKg(movement.weightKg) : '';
    return `
      <div class="movement">
        <span class="idx">${index + 1}</span>
        <span class="mname">${esc(movement.name)}</span>
        <span class="mreps">${movement.reps}${override ? `<span class="mkg">${esc(override)}</span>` : ''}</span>
      </div>`;
  }).join('');

  let bestHTML = '';
  if (best?.type === 'amrap') {
    bestHTML = `
      <div class="best-callout">
        ${ICONS.star}
        <div class="best-text"><strong>${best.rounds} ${best.rounds === 1 ? 'ronda' : 'rondas'}</strong> · mejor marca</div>
      </div>`;
  } else if (best?.type === 'rounds') {
    bestHTML = `
      <div class="best-callout">
        ${ICONS.check}
        <div class="best-text"><strong>Completada ${best.count} ${best.count === 1 ? 'vez' : 'veces'}</strong>${best.bestTimeSec
          ? ` · mejor tiempo <strong>${fmtClock(best.bestTimeSec)}</strong>`
          : ` · última ${esc(fmtDate(best.last))}`}</div>
      </div>`;
  }

  const historyHTML = results.length
    ? results.map((result) => {
        const isBestTime = best?.bestTimeSec && Number(result.durationSec) === best.bestTimeSec;
        const value = routine.format === 'amrap'
          ? `${result.rounds} <span class="unit">${result.rounds === 1 ? 'ronda' : 'rondas'}</span>`
          : result.durationSec
            ? `${fmtClock(result.durationSec)} <span class="unit">${result.rounds}/${result.targetRounds ?? routine.targetRounds} rondas</span>${isBestTime ? ' <span class="best-tag">Mejor</span>' : ''}`
            : `${result.rounds}/${result.targetRounds ?? routine.targetRounds} <span class="unit">rondas</span>`;
        return `
          <div class="result-row">
            <div class="result-main">
              <div class="result-value">${value}</div>
              <div class="result-date">${esc(fmtDate(result.date))}${result.format === 'amrap' && result.timeCapSec ? ` · ${Math.round(result.timeCapSec / 60)} min` : ''}</div>
              ${result.note ? `<div class="result-note">${esc(result.note)}</div>` : ''}
            </div>
            <button class="result-del" data-action="delete-result" data-id="${esc(result.id)}" aria-label="Borrar resultado">${ICONS.trash}</button>
          </div>`;
      }).join('')
    : '<div class="empty" style="padding:28px 16px"><p>Todavía no hay resultados guardados. Cuando entrenes esta rutina aparecerán aquí.</p></div>';

  let ctaLabel = 'Entrenar';
  if (session && session.routineId === id) {
    const done = session.status === 'finished' || sessionIsExpired();
    ctaLabel = done ? 'Guardar resultado' : 'Continuar entrenamiento';
  }

  const app = $('#app');
  app.innerHTML = `
    <div class="view view-detail">
      <header class="appbar">
        <button class="icon-btn" data-action="nav" data-href="#/" aria-label="Volver a la biblioteca">${ICONS.back}</button>
        <div class="appbar-title">Rutina</div>
        <div class="spacer"></div>
        <button class="icon-btn ${routine.favorite ? 'on' : ''}" data-action="toggle-fav" data-id="${esc(routine.id)}"
          aria-label="${routine.favorite ? 'Quitar de favoritas' : 'Marcar como favorita'}"
          aria-pressed="${Boolean(routine.favorite)}">${ICONS.star}</button>
        <a class="icon-btn" href="#/edit/${esc(routine.id)}" aria-label="Editar rutina">${ICONS.edit}</a>
      </header>
      <div class="detail">
        <h1 class="detail-title">${esc(routine.name)}</h1>
        <div class="detail-badges">
          <span class="badge ${routine.format === 'amrap' ? 'badge-accent' : ''}">${esc(badgeLabel(routine))}</span>
          <span class="badge">${routine.movements.length} ${routine.movements.length === 1 ? 'movimiento' : 'movimientos'}</span>
          ${routine.favorite ? '<span class="badge badge-accent">Favorita</span>' : ''}
        </div>
        <div class="detail-meta">
          ${routine.weightKg ? `<span>Peso <strong>${esc(fmtKg(routine.weightKg))}</strong></span>` : '<span>Peso sin definir</span>'}
          <span>${routine.format === 'amrap' ? 'Tantas rondas como puedas' : `${routine.targetRounds} rondas, sin reloj`}</span>
        </div>

        <section class="section">
          <div class="section-title">Movimientos <span class="count">${esc(shortFormatLabel(routine))}</span></div>
          <div class="movements">${movementRows}</div>
        </section>

        ${routine.notes ? `
          <section class="section">
            <div class="section-title">Notas</div>
            <div class="notes-box">${esc(routine.notes)}</div>
          </section>` : ''}

        ${source ? `
          <section class="section">
            <div class="section-title">Origen</div>
            <a class="source-link" href="${esc(source)}" target="_blank" rel="noopener noreferrer">
              ${ICONS.external}<span>${esc(source.replace(/^https?:\/\//, ''))}</span>
            </a>
          </section>` : ''}

        <section class="section">
          <div class="section-title">Historial <span class="count">${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}</span></div>
          ${bestHTML}
          ${routine.format === 'rounds' ? durationChartHTML(results) : ''}
          <div class="history">${historyHTML}</div>
        </section>
      </div>
      <div class="cta-bar">
        <button class="btn btn-primary btn-lg btn-block" data-action="train" data-id="${esc(routine.id)}">
          ${ICONS.play}${esc(ctaLabel)}
        </button>
      </div>
    </div>`;

  state.viewCleanup = () => { state.viewCleanup = null; };
}

/* ---------- Formulario ---------- */

function blankDraft() {
  return {
    id: null,
    name: '',
    format: 'amrap',
    timeCapMin: 20,
    targetRounds: 5,
    weightKg: '',
    movements: [{ name: '', reps: '', weightKg: '' }],
    notes: '',
    sourceUrl: '',
    favorite: false,
    createdAt: null
  };
}

function draftFromRoutine(routine) {
  return {
    id: routine.id,
    name: routine.name,
    format: routine.format,
    timeCapMin: routine.format === 'amrap' ? Math.round(routine.timeCapSec / 60) : 20,
    targetRounds: routine.format === 'rounds' ? routine.targetRounds : 5,
    weightKg: routine.weightKg != null ? String(routine.weightKg) : '',
    movements: routine.movements.map((movement) => ({
      name: movement.name,
      reps: String(movement.reps),
      weightKg: movement.weightKg != null ? String(movement.weightKg) : ''
    })),
    notes: routine.notes || '',
    sourceUrl: routine.sourceUrl || '',
    favorite: Boolean(routine.favorite),
    createdAt: routine.createdAt || Date.now()
  };
}

function serializeDraft(draft) {
  return JSON.stringify({
    name: draft.name,
    format: draft.format,
    timeCapMin: draft.timeCapMin,
    targetRounds: draft.targetRounds,
    weightKg: draft.weightKg,
    movements: draft.movements.map((movement) => ({
      name: movement.name,
      reps: movement.reps,
      weightKg: movement.weightKg
    })),
    notes: draft.notes,
    sourceUrl: draft.sourceUrl
  });
}

function formatFieldsHTML(draft) {
  if (draft.format === 'amrap') {
    return `
      <span class="field-label">Tiempo</span>
      <div class="time-presets" id="time-presets">
        ${[5, 10, 15, 20, 30].map((minutes) => `
          <button type="button" class="chip ${Math.round(Number(draft.timeCapMin)) === minutes ? 'active' : ''}"
            data-action="set-time" data-min="${minutes}">${minutes} min</button>`).join('')}
      </div>
      <div class="minutes-field">
        <input class="input" id="time-min" data-field="timeCapMin" type="number" inputmode="numeric"
          min="1" max="180" value="${esc(draft.timeCapMin)}" aria-label="Minutos de AMRAP">
        <span>minutos</span>
      </div>`;
  }
  return `
    <span class="field-label">Rondas objetivo</span>
    <div class="stepper">
      <button type="button" class="step-btn" data-action="target-dec" aria-label="Menos rondas">−</button>
      <input class="step-input" id="target-rounds" data-field="targetRounds" type="number" inputmode="numeric"
        min="1" max="50" value="${esc(draft.targetRounds)}" aria-label="Rondas objetivo">
      <span class="step-unit">rondas</span>
      <button type="button" class="step-btn" data-action="target-inc" aria-label="Más rondas">+</button>
    </div>`;
}

function movementNamesDatalist() {
  const names = new Set(SEED_MOVEMENTS);
  state.routines.forEach((routine) => {
    routine.movements.forEach((movement) => {
      const name = String(movement.name || '').trim();
      if (name) names.add(name);
    });
  });
  return Array.from(names)
    .sort((a, b) => a.localeCompare(b, 'es'))
    .map((name) => `<option value="${esc(name)}"></option>`)
    .join('');
}

function kgPlaceholder() {
  const weight = String(formState?.draft.weightKg ?? '').trim();
  return weight || '—';
}

function movementsEditorHTML() {
  return formState.draft.movements.map((movement, index) => `
    <div class="move-card">
      <div class="move-top">
        <input class="input" id="move-name-${index}" name="move-name-${index}" data-move-index="${index}"
          data-move-field="name" type="text" value="${esc(movement.name)}"
          placeholder="Movimiento (swing, clean…)" list="movement-names"
          aria-label="Movimiento ${index + 1}" maxlength="80">
        <button type="button" class="move-remove" data-action="remove-movement" data-index="${index}"
          aria-label="Quitar movimiento" ${formState.draft.movements.length <= 1 ? 'disabled' : ''}>${ICONS.close}</button>
      </div>
      <div class="move-bottom">
        <div class="mini-field">
          <label for="move-reps-${index}">Reps</label>
          <input id="move-reps-${index}" data-move-index="${index}" data-move-field="reps" type="number"
            inputmode="numeric" min="1" max="999" value="${esc(movement.reps)}" aria-label="Repeticiones">
        </div>
        <div class="mini-field">
          <label for="move-kg-${index}">Kg</label>
          <input id="move-kg-${index}" data-move-index="${index}" data-move-field="weightKg" type="number"
            inputmode="decimal" min="0" step="0.5" value="${esc(movement.weightKg)}"
            placeholder="${esc(kgPlaceholder())}" aria-label="Peso en kilos, opcional">
        </div>
        <div class="move-tools">
          <button type="button" data-action="move-up" data-index="${index}" aria-label="Subir movimiento"
            ${index === 0 ? 'disabled' : ''}>${ICONS.up}</button>
          <button type="button" data-action="move-down" data-index="${index}" aria-label="Bajar movimiento"
            ${index === formState.draft.movements.length - 1 ? 'disabled' : ''}>${ICONS.down}</button>
        </div>
      </div>
    </div>`).join('');
}

function renderForm(id) {
  const editing = Boolean(id);
  const routine = editing ? routineById(id) : null;
  if (editing && !routine) {
    toast('Esa rutina ya no existe.');
    go('#/');
    return;
  }

  const draft = routine ? draftFromRoutine(routine) : blankDraft();
  const hasResults = editing && state.results.some((result) => result.routineId === id);
  formState = {
    draft,
    editingId: editing ? id : null,
    hasResults,
    nameTouched: editing,
    initial: serializeDraft(draft)
  };

  const app = $('#app');
  app.innerHTML = `
    <div class="view view-form">
      <header class="appbar">
        <button class="icon-btn" data-action="form-back" aria-label="Volver">${ICONS.back}</button>
        <div class="appbar-title">${editing ? 'Editar rutina' : 'Nueva rutina'}</div>
        <div class="spacer"></div>
      </header>
      <form class="form" id="routine-form" novalidate>
        <section class="form-section">
          <span class="field-label">Formato</span>
          <div class="segmented" role="group" aria-label="Formato de la rutina">
            <button type="button" data-action="set-format" data-format="amrap"
              class="${draft.format === 'amrap' ? 'active' : ''}" ${hasResults ? 'disabled' : ''}>
              AMRAP<small>por tiempo</small>
            </button>
            <button type="button" data-action="set-format" data-format="rounds"
              class="${draft.format === 'rounds' ? 'active' : ''}" ${hasResults ? 'disabled' : ''}>
              Rondas<small>sin reloj</small>
            </button>
          </div>
          ${hasResults ? '<p class="field-hint">El formato no se puede cambiar porque esta rutina ya tiene resultados.</p>' : ''}
        </section>

        <section class="form-section" id="format-fields">${formatFieldsHTML(draft)}</section>

        <section class="form-section">
          <div class="section-title">Movimientos <span class="count" id="move-count"></span></div>
          <div class="moves-editor" id="moves-editor">${movementsEditorHTML()}</div>
          <button type="button" class="add-move" data-action="add-movement">${ICONS.plus} Añadir movimiento</button>
          <datalist id="movement-names">${movementNamesDatalist()}</datalist>
        </section>

        <section class="form-section">
          <label class="field-label" for="weight">Peso de la pesa (kg)</label>
          <input class="input" id="weight" data-field="weightKg" type="number" inputmode="decimal"
            step="0.5" min="0" placeholder="Opcional" value="${esc(draft.weightKg)}">
          <p class="field-hint">Opcional. Si un movimiento usa otra pesa, indícalo en su fila; vacío = este peso.</p>
        </section>

        <section class="form-section">
          <label class="field-label" for="routine-name">Nombre</label>
          <div class="name-row">
            <input class="input" id="routine-name" data-field="name" type="text" maxlength="90"
              value="${esc(draft.name)}" placeholder="Se genera solo">
            <button type="button" class="btn btn-ghost btn-sm" data-action="regenerate-name">Generar</button>
          </div>
          <p class="field-hint">Si lo dejas vacío, se genera solo.</p>
        </section>

        <section class="form-section">
          <label class="field-label" for="notes">Notas</label>
          <textarea class="textarea" id="notes" data-field="notes" rows="3"
            placeholder="Sensaciones, variantes, descansos…">${esc(draft.notes)}</textarea>
        </section>

        <section class="form-section">
          <label class="field-label" for="source">Enlace de origen</label>
          <input class="input" id="source" data-field="sourceUrl" type="text" inputmode="url"
            placeholder="https://instagram.com/…" value="${esc(draft.sourceUrl)}">
        </section>

        <div id="form-error" class="form-error" hidden></div>

        ${editing ? `
          <section class="form-section">
            <button type="button" class="btn btn-danger btn-block" data-action="delete-routine" data-id="${esc(id)}">
              ${ICONS.trash} Eliminar rutina
            </button>
          </section>` : ''}
      </form>

      <div class="cta-bar">
        <button class="btn btn-primary btn-lg btn-block" data-action="save-routine">Guardar rutina</button>
      </div>
    </div>`;

  if (!editing) syncAutoName();
  updateMoveCount();
  bindForm();
}

function bindForm() {
  const form = $('#routine-form');
  if (!form) return;

  form.addEventListener('input', (event) => {
    const target = event.target;
    if (!formState) return;

    if (target.dataset.moveField) {
      const index = Number(target.dataset.moveIndex);
      const movement = formState.draft.movements[index];
      if (!movement) return;
      movement[target.dataset.moveField] = target.value;
      if (target.dataset.moveField === 'name' || target.dataset.moveField === 'reps') {
        syncAutoName();
      }
      return;
    }

    const field = target.dataset.field;
    if (!field) return;

    if (field === 'name') {
      formState.nameTouched = true;
      formState.draft.name = target.value;
      return;
    }

    formState.draft[field] = target.value;
    if (field === 'timeCapMin') {
      syncTimeChips();
      syncAutoName();
    } else if (field === 'targetRounds') {
      syncAutoName();
    } else if (field === 'weightKg') {
      syncKgPlaceholders();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    saveRoutineForm();
  });

  const formCleanup = () => {
    formState = null;
  };
  const viewCleanup = () => {
    formCleanup();
    state.viewCleanup = null;
  };
  state.viewCleanup = viewCleanup;
}

function updateMoveCount() {
  const count = $('#move-count');
  if (count && formState) {
    const n = formState.draft.movements.length;
    count.textContent = `${n} ${n === 1 ? 'movimiento' : 'movimientos'}`;
  }
}

function renderMovements(focusIndex = null) {
  const editor = $('#moves-editor');
  if (!editor || !formState) return;
  editor.innerHTML = movementsEditorHTML();
  updateMoveCount();
  if (focusIndex != null) {
    const input = editor.querySelector(`[data-move-index="${focusIndex}"][data-move-field="name"]`);
    if (input) input.focus();
  }
}

function renderFormatFields() {
  const container = $('#format-fields');
  if (!container || !formState) return;
  container.innerHTML = formatFieldsHTML(formState.draft);
}

function syncAutoName() {
  if (!formState) return;
  const input = $('#routine-name');
  if (!input || formState.nameTouched) return;
  input.value = autoName(formState.draft);
}

function syncTimeChips() {
  if (!formState) return;
  const value = Math.round(Number(formState.draft.timeCapMin));
  $$('#time-presets [data-action="set-time"]').forEach((button) => {
    button.classList.toggle('active', Number(button.dataset.min) === value);
  });
}

function syncKgPlaceholders() {
  if (!formState) return;
  const placeholder = kgPlaceholder();
  $$('#moves-editor [data-move-field="weightKg"]').forEach((input) => {
    input.placeholder = placeholder;
  });
}

function setFormat(format) {
  if (!formState || formState.hasResults) return;
  if (formState.draft.format === format) return;
  formState.draft.format = format;
  $$('#routine-form [data-action="set-format"]').forEach((button) => {
    button.classList.toggle('active', button.dataset.format === format);
  });
  renderFormatFields();
  syncAutoName();
}

function setTime(minutes) {
  if (!formState) return;
  formState.draft.timeCapMin = minutes;
  const input = $('#time-min');
  if (input) input.value = String(minutes);
  syncTimeChips();
  syncAutoName();
}

function stepTarget(delta) {
  if (!formState) return;
  const current = clampInt(formState.draft.targetRounds, 1, 50);
  const next = clampInt(current + delta, 1, 50);
  formState.draft.targetRounds = next;
  const input = $('#target-rounds');
  if (input) input.value = String(next);
  syncAutoName();
}

function addMovement() {
  if (!formState || formState.draft.movements.length >= MAX_MOVEMENTS) return;
  formState.draft.movements.push({ name: '', reps: '', weightKg: '' });
  renderMovements(formState.draft.movements.length - 1);
  syncAutoName();
}

function removeMovement(index) {
  if (!formState || formState.draft.movements.length <= 1) return;
  formState.draft.movements.splice(index, 1);
  renderMovements();
  syncAutoName();
}

function moveMovement(index, direction) {
  if (!formState) return;
  const target = index + direction;
  const list = formState.draft.movements;
  if (target < 0 || target >= list.length) return;
  [list[index], list[target]] = [list[target], list[index]];
  renderMovements();
  syncAutoName();
}

function regenerateName() {
  if (!formState) return;
  formState.nameTouched = false;
  syncAutoName();
}

function showFormError(message) {
  const box = $('#form-error');
  if (!box) return;
  box.textContent = message;
  box.hidden = false;
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function hideFormError() {
  const box = $('#form-error');
  if (box) {
    box.hidden = true;
    box.textContent = '';
  }
}

async function formBack() {
  if (!formState) {
    go('#/');
    return;
  }
  const dirty = serializeDraft(formState.draft) !== formState.initial;
  if (dirty) {
    const ok = await confirmDialog({
      title: 'Descartar cambios',
      message: 'Si sales ahora, los cambios de esta rutina no se guardarán.',
      confirmLabel: 'Descartar',
      cancelLabel: 'Seguir editando',
      danger: true
    });
    if (!ok) return;
  }
  const id = formState.editingId;
  go(id ? `#/routine/${id}` : '#/');
}

async function saveRoutineForm() {
  if (!formState) return;
  hideFormError();

  const draft = formState.draft;
  const errors = [];
  const timeCapMin = Math.round(Number(draft.timeCapMin));
  const targetRounds = Math.round(Number(draft.targetRounds));

  if (draft.format === 'amrap' && (!Number.isFinite(timeCapMin) || timeCapMin < 1 || timeCapMin > 180)) {
    errors.push('El tiempo debe estar entre 1 y 180 minutos.');
  }
  if (draft.format === 'rounds' && (!Number.isFinite(targetRounds) || targetRounds < 1 || targetRounds > 50)) {
    errors.push('Las rondas objetivo deben estar entre 1 y 50.');
  }

  const movements = [];
  draft.movements.forEach((movement, index) => {
    const name = String(movement.name || '').trim();
    const repsRaw = String(movement.reps ?? '').trim();
    const kgRaw = String(movement.weightKg ?? '').trim();
    if (!name && !repsRaw && !kgRaw) return;

    if (!name) {
      errors.push(`Movimiento ${index + 1}: falta el nombre.`);
      return;
    }
    const reps = Math.round(Number(repsRaw));
    if (!Number.isFinite(reps) || reps < 1) {
      errors.push(`Movimiento ${index + 1}: indica las repeticiones.`);
      return;
    }
    const kg = kgRaw === '' ? null : Number(kgRaw.replace(',', '.'));
    if (kg !== null && (!Number.isFinite(kg) || kg < 0)) {
      errors.push(`Movimiento ${index + 1}: el peso no es válido.`);
      return;
    }
    movements.push({
      name: name.slice(0, 80),
      reps: Math.min(999, reps),
      weightKg: kg && kg > 0 ? kg : null
    });
  });

  if (!movements.length) errors.push('Añade al menos un movimiento con sus repeticiones.');

  const weightRaw = String(draft.weightKg ?? '').trim();
  const weight = weightRaw === '' ? null : Number(weightRaw.replace(',', '.'));
  if (weight !== null && (!Number.isFinite(weight) || weight < 0)) {
    errors.push('El peso general no es válido.');
  }

  let sourceUrl = '';
  if (String(draft.sourceUrl || '').trim()) {
    const normalized = normalizeUrl(draft.sourceUrl);
    if (!normalized) errors.push('El enlace no es válido. Usa una dirección http o https.');
    else sourceUrl = normalized;
  }

  if (errors.length) {
    showFormError(errors[0]);
    return;
  }

  const original = formState.editingId ? routineById(formState.editingId) : null;
  const finalFormat = formState.hasResults && original ? original.format : draft.format;
  const auto = autoName({
    format: finalFormat,
    timeCapMin,
    targetRounds,
    movements: movements.map((movement) => ({ name: movement.name }))
  });
  let name = String(draft.name || '').trim();
  if (!name || !formState.nameTouched) name = auto;
  name = name.slice(0, 90);

  const routine = {
    id: formState.editingId || uid(),
    name,
    format: finalFormat,
    timeCapSec: finalFormat === 'amrap' ? timeCapMin * 60 : null,
    targetRounds: finalFormat === 'rounds' ? targetRounds : null,
    weightKg: weight && weight > 0 ? weight : null,
    movements,
    notes: String(draft.notes || '').trim().slice(0, MAX_NOTE_LENGTH),
    sourceUrl,
    favorite: original ? Boolean(original.favorite) : false,
    createdAt: original ? original.createdAt : Date.now(),
    updatedAt: Date.now()
  };

  try {
    await idbPut('routines', routine);
    if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
    await reloadData();
    toast('Rutina guardada');
    const targetId = routine.id;
    formState = null;
    go(`#/routine/${targetId}`);
  } catch (error) {
    console.error(error);
    showFormError('No se pudo guardar la rutina. Inténtalo de nuevo.');
  }
}

async function deleteRoutineFlow(id) {
  if (!formState) return;
  const routine = routineById(id);
  if (!routine) return;
  const count = state.results.filter((result) => result.routineId === id).length;
  const resultPart = count === 0 ? '' : count === 1 ? ' y su resultado' : ` y sus ${count} resultados`;
  const ok = await confirmDialog({
    title: 'Eliminar rutina',
    message: `Se eliminará «${routine.name}»${resultPart}. No se puede deshacer.`,
    confirmLabel: 'Eliminar',
    cancelLabel: 'Cancelar',
    danger: true
  });
  if (!ok) return;
  try {
    await deleteRoutineCascade(id);
    if (session && session.routineId === id) clearSession();
    formState = null;
    await reloadData();
    go('#/');
    toast('Rutina eliminada');
  } catch (error) {
    console.error(error);
    toast('No se pudo eliminar la rutina.');
  }
}

/* ---------- Entrenamiento ---------- */

function stopTrainTimer() {
  if (trainTimerId) {
    window.clearInterval(trainTimerId);
    trainTimerId = null;
  }
}

function restRemainingMs(s = session) {
  if (!s || !s.restUntil) return 0;
  return Math.max(0, Number(s.restUntil) - Date.now());
}

function endRest({ notify = true } = {}) {
  if (!session || !session.restUntil) return;
  session.restUntil = null;
  persistSession();
  updateTrainingDynamic();
  if (notify) {
    vibrate([220, 100, 220]);
    toast('¡Descanso terminado! A por la siguiente ronda.');
  }
}

function startTrainTimer() {
  stopTrainTimer();
  if (!session || session.status !== 'active') return;
  const amrapRunning = session.format === 'amrap' && !session.paused;
  const roundsRunning = session.format === 'rounds';
  if (!amrapRunning && !roundsRunning) return;
  const tick = () => {
    if (!session || session.status !== 'active') {
      stopTrainTimer();
      return;
    }
    if (session.format === 'rounds') {
      if (session.restUntil && restRemainingMs() <= 0) endRest();
    } else if (sessionRemainingMs() <= 0) {
      finishSession();
      return;
    }
    updateTrainingDynamic();
  };
  trainTimerId = window.setInterval(tick, 250);
  tick();
}

function updateTrainingDynamic() {
  if (!session || state.route.name !== 'train') return;
  const timer = $('#train-timer');
  if (timer && session.format === 'amrap') {
    const remaining = sessionRemainingMs();
    timer.textContent = fmtClock(Math.ceil(remaining / 1000));
    timer.classList.toggle('low', remaining <= 60000);
    const fill = $('#train-progress');
    if (fill) {
      const total = Math.max(1, session.timeCapSec * 1000);
      fill.style.width = `${Math.max(0, Math.min(100, (remaining / total) * 100))}%`;
    }
    const progress = $('#train-progress-wrap');
    if (progress) progress.classList.toggle('low', remaining <= 60000);
    const sub = $('#timer-sub');
    if (sub) sub.textContent = session.paused ? 'En pausa' : '';
    const pause = $('#pause-btn');
    if (pause) pause.textContent = session.paused ? 'Reanudar' : 'Pausa';
  }

  const elapsed = $('#elapsed');
  if (elapsed) {
    const ms = sessionActiveMs();
    if (ms != null) elapsed.textContent = fmtClock(Math.floor(ms / 1000));
  }

  const rest = $('#rest');
  if (rest && session.format === 'rounds') {
    const restLeft = restRemainingMs();
    rest.hidden = restLeft <= 0;
    const restTime = $('#rest-time');
    if (restTime) restTime.textContent = fmtClock(Math.ceil(restLeft / 1000));
    const restFill = $('#rest-progress');
    if (restFill) restFill.style.width = `${Math.max(0, Math.min(100, (restLeft / REST_MS) * 100))}%`;
  }

  const count = $('#round-count');
  if (count) count.textContent = String(session.rounds);
  const minus = $('#round-minus');
  if (minus) minus.disabled = session.rounds <= 0;
  const plus = $('#round-plus');
  if (plus) plus.disabled = session.format === 'rounds' && session.rounds >= session.targetRounds;
}

function renderTrainConflict(routine) {
  const other = routineById(session?.routineId);
  $('#app').innerHTML = `
    <div class="train">
      <header class="appbar">
        <button class="icon-btn" data-action="nav" data-href="#/routine/${esc(routine.id)}" aria-label="Volver">${ICONS.back}</button>
        <div class="train-name">${esc(routine.name)}</div>
      </header>
      <div class="train-body">
        <div class="train-finished">
          <div class="finished-mark">${ICONS.info || ICONS.kettlebell}</div>
          <h2>Otra sesión en curso</h2>
          <p>Tienes un entrenamiento sin terminar${other ? ` de «${esc(other.name)}»` : ''}. Termínalo o descártalo antes de empezar este.</p>
          <div class="finished-actions">
            <button class="btn btn-primary btn-lg" data-action="resume-session">Continuar la otra sesión</button>
            <button class="btn btn-ghost" data-action="train-force" data-id="${esc(routine.id)}">Descartar y empezar esta</button>
          </div>
        </div>
      </div>
    </div>`;
  state.viewCleanup = () => { state.viewCleanup = null; };
}

function renderTraining(id) {
  const routine = routineById(id);
  if (!routine) {
    toast('Esa rutina ya no existe.');
    go('#/');
    return;
  }

  if (!session || session.routineId !== id) {
    if (session) {
      renderTrainConflict(routine);
      return;
    }
    startSession(routine);
  }

  if (session.status === 'active' && session.format === 'amrap' && sessionIsExpired()) {
    finishSession();
    return;
  }

  if (session.status === 'finished') {
    renderTrainFinished(routine);
    return;
  }

  renderTrainActive(routine);
}

/* Disposición de la lista de ejercicios: 'list' (una columna) o 'grid' (dos columnas). */

function getExLayout() {
  try {
    return localStorage.getItem(EX_LAYOUT_KEY) === 'grid' ? 'grid' : 'list';
  } catch (_) {
    return 'list';
  }
}

function exLayoutButton(gridLayout) {
  return `<button class="icon-btn" id="ex-layout-btn" data-action="toggle-ex-layout"
    aria-label="${gridLayout ? 'Ver ejercicios en una columna' : 'Ver ejercicios en dos columnas'}">${gridLayout ? ICONS.list : ICONS.grid}</button>`;
}

function toggleExLayout() {
  const next = getExLayout() === 'grid' ? 'list' : 'grid';
  try { localStorage.setItem(EX_LAYOUT_KEY, next); } catch (_) { /* nada */ }
  const list = $('#ex-list');
  if (list) list.classList.toggle('grid', next === 'grid');
  const button = $('#ex-layout-btn');
  if (button) button.outerHTML = exLayoutButton(next === 'grid');
}

function renderTrainActive(routine) {
  const isAmrap = session.format === 'amrap';
  const movements = Array.isArray(session.movements) && session.movements.length
    ? session.movements
    : routine.movements.map((movement) => ({
        name: movement.name,
        reps: movement.reps,
        weightKg: movement.weightKg != null ? movement.weightKg : (routine.weightKg ?? null)
      }));

  const remaining = sessionRemainingMs();
  const initialTime = fmtClock(Math.ceil(remaining / 1000));
  const initialProgress = Math.max(0, Math.min(100, (remaining / Math.max(1, session.timeCapSec * 1000)) * 100));

  const movementRows = movements.map((movement, index) => `
    <div class="ex-row">
      <span class="idx">${index + 1}</span>
      <span class="ex-name">${esc(movement.name)}</span>
      <span class="ex-reps">${movement.reps}${movement.weightKg != null ? `<span class="ex-kg">${esc(fmtKg(movement.weightKg))}</span>` : ''}</span>
    </div>`).join('');

  const gridLayout = getExLayout() === 'grid';

  $('#app').innerHTML = `
    <div class="train">
      <header class="appbar">
        <button class="icon-btn" data-action="train-back" aria-label="Salir del entrenamiento">${ICONS.back}</button>
        <div class="train-name">${esc(session.name)}</div>
        <div class="spacer"></div>
        ${exLayoutButton(gridLayout)}
      </header>
      <div class="train-body">
        <div class="train-top ${isAmrap ? '' : 'no-clock'}">
          ${isAmrap ? `
            <div class="train-clock">
              <div class="format-line">AMRAP · ${Math.round(session.timeCapSec / 60)} min</div>
              <div class="timer ${remaining <= 60000 ? 'low' : ''}" id="train-timer">${initialTime}</div>
              <div class="timer-sub" id="timer-sub">${session.paused ? 'En pausa' : ''}</div>
            </div>
          ` : `<div class="format-line">RONDAS${sessionActiveMs() != null ? ` · <span id="elapsed">${fmtClock(Math.floor(sessionActiveMs() / 1000))}</span>` : ''}</div>`}

          <div class="round-card">
            <div class="round-main">
              <div class="round-count">
                <span id="round-count">${session.rounds}</span>${session.format === 'rounds' ? `<span class="rc-total">/ ${session.targetRounds}</span>` : ''}
              </div>
              <div class="round-label">rondas</div>
            </div>
            <button class="round-minus" id="round-minus" data-action="round-minus" aria-label="Restar una ronda"
              ${session.rounds <= 0 ? 'disabled' : ''}>−</button>
            <button class="round-plus" id="round-plus" data-action="round-plus" aria-label="Sumar una ronda"
              ${session.format === 'rounds' && session.rounds >= session.targetRounds ? 'disabled' : ''}>+1</button>
          </div>

          ${isAmrap ? '' : `
            <div class="rest" id="rest" ${restRemainingMs() > 0 ? '' : 'hidden'}>
              <div class="rest-label">Descanso</div>
              <div class="rest-time" id="rest-time">${fmtClock(Math.ceil(restRemainingMs() / 1000))}</div>
              <button class="btn btn-secondary rest-skip" data-action="rest-skip">Saltar</button>
              <div class="progress rest-bar"><i id="rest-progress" style="width:${Math.min(100, (restRemainingMs() / REST_MS) * 100)}%"></i></div>
            </div>
          `}
        </div>

        ${isAmrap ? `
          <div class="progress ${remaining <= 60000 ? 'low' : ''}" id="train-progress-wrap">
            <i id="train-progress" style="width:${initialProgress}%"></i>
          </div>
        ` : ''}

        <div class="ex-list ${gridLayout ? 'grid' : ''}" id="ex-list"
          style="--ex-rows:${Math.ceil(movements.length / 2)}">${movementRows}</div>

        <div class="train-actions">
          ${isAmrap
            ? `<button class="btn btn-secondary" id="pause-btn" data-action="train-pause">${session.paused ? 'Reanudar' : 'Pausa'}</button>`
            : ''}
          <button class="btn btn-danger" data-action="train-terminate">Terminar</button>
        </div>
      </div>
    </div>`;

  state.viewCleanup = () => {
    stopTrainTimer();
    releaseWakeLock();
    if (session && session.status === 'active' && session.format === 'amrap' && !session.paused) {
      session.remainingMs = sessionRemainingMs();
      session.paused = true;
      session.deadline = null;
      persistSession();
    }
    state.viewCleanup = null;
  };

  syncActiveTime();
  requestWakeLock();
  if (!isAmrap && session.restUntil && restRemainingMs() <= 0) {
    session.restUntil = null; // El descanso terminó mientras la app estaba cerrada.
    persistSession();
  }
  startTrainTimer();
  updateTrainingDynamic();
}

function renderTrainFinished(routine) {
  const isAmrap = session.format === 'amrap';
  const rounds = session.rounds;
  $('#app').innerHTML = `
    <div class="train">
      <header class="appbar">
        <button class="icon-btn" data-action="train-back" aria-label="Volver a la rutina">${ICONS.back}</button>
        <div class="train-name">${esc(session.name)}</div>
        <div class="spacer"></div>
      </header>
      <div class="train-body">
        <div class="train-finished">
          <div class="finished-mark">${ICONS.check}</div>
          <h2>${isAmrap ? '¡Tiempo!' : '¡Completada!'}</h2>
          <p>${isAmrap
            ? `${rounds} ${rounds === 1 ? 'ronda completada' : 'rondas completadas'}. Guarda tu resultado para verlo en el historial.`
            : `${session.targetRounds} de ${session.targetRounds} rondas${session.durationSec ? ` en <strong>${fmtClock(session.durationSec)}</strong>` : ''}. Guarda la sesión para que quede registrada.`}</p>
          <div class="finished-actions">
            <button class="btn btn-primary btn-lg" data-action="open-result">Guardar resultado</button>
            <button class="btn btn-ghost" data-action="discard-session">Descartar sesión</button>
          </div>
        </div>
      </div>
    </div>`;

  state.viewCleanup = () => {
    stopTrainTimer();
    releaseWakeLock();
    state.viewCleanup = null;
  };

  stopTrainTimer();
  requestWakeLock();
  openResultSheet();
}

function pauseSession() {
  if (!session || session.status !== 'active' || session.format !== 'amrap' || session.paused) return;
  session.remainingMs = sessionRemainingMs();
  session.paused = true;
  session.deadline = null;
  persistSession();
  stopTrainTimer();
  updateTrainingDynamic();
}

function resumeSessionTimer() {
  if (!session || session.status !== 'active' || session.format !== 'amrap' || !session.paused) return;
  session.deadline = Date.now() + Math.max(0, Number(session.remainingMs) || 0);
  session.paused = false;
  persistSession();
  requestWakeLock();
  startTrainTimer();
  updateTrainingDynamic();
}

function finishSession() {
  if (!session || session.status !== 'active') return;
  const now = Date.now();
  if (session.format === 'rounds' && typeof session.activeMs === 'number') {
    closeActiveSegment(activeSegmentEnd(now));
    session.durationSec = Math.max(1, Math.round(session.activeMs / 1000));
  } else {
    closeActiveSegment(now);
  }
  session.status = 'finished';
  session.finishedAt = now;
  if (session.format === 'amrap') {
    session.remainingMs = Math.max(0, sessionRemainingMs());
    session.deadline = null;
  }
  session.paused = true;
  persistSession();
  stopTrainTimer();
  vibrate([180, 90, 180, 90, 260]);
  if (state.route.name === 'train' && state.route.id === session.routineId) {
    renderTraining(session.routineId);
  }
}

function changeRounds(delta) {
  if (!session || session.status !== 'active') return;
  let next = Math.max(0, session.rounds + delta);
  if (session.format === 'rounds') {
    next = Math.min(session.targetRounds, next);
  } else {
    next = Math.min(999, next);
  }
  if (next === session.rounds) return;
  session.rounds = next;
  if (session.format === 'rounds') {
    // Descanso solo entre rondas: no tras la última ni al deshacer.
    session.restUntil = delta > 0 && next < session.targetRounds ? Date.now() + REST_MS : null;
  }
  persistSession();
  if (session.format === 'rounds') startTrainTimer();
  updateTrainingDynamic();
  if (session.format === 'rounds' && session.rounds >= session.targetRounds) {
    finishSession();
  }
}

async function leaveTraining() {
  if (!session) {
    go('#/');
    return;
  }
  const routineId = session.routineId;
  if (session.status === 'active') {
    const isAmrap = session.format === 'amrap';
    const ok = await confirmDialog({
      title: 'Salir del entrenamiento',
      message: isAmrap
        ? 'El cronómetro se pausará y podrás continuar desde la biblioteca.'
        : 'La sesión quedará guardada y podrás continuar donde la dejaste.',
      confirmLabel: 'Salir',
      cancelLabel: 'Seguir entrenando'
    });
    if (!ok) return;
  }
  go(`#/routine/${routineId}`);
}

async function terminateTraining() {
  if (!session || session.status !== 'active') return;
  const isAmrap = session.format === 'amrap';
  const ok = await confirmDialog({
    title: isAmrap ? 'Terminar antes de tiempo' : 'Salir sin completar',
    message: isAmrap
      ? 'Todavía queda tiempo. Si terminas ahora, la sesión se descartará y no se guardará ningún resultado.'
      : 'Aún no has completado todas las rondas. La sesión se descartará.',
    confirmLabel: 'Descartar sesión',
    cancelLabel: 'Seguir',
    danger: true
  });
  if (!ok) return;
  const routineId = session.routineId;
  clearSession();
  stopTrainTimer();
  releaseWakeLock();
  go(`#/routine/${routineId}`);
  toast('Sesión descartada');
}

async function discardFromBanner() {
  if (!session) return;
  const finished = session.status === 'finished' || sessionIsExpired();
  const ok = await confirmDialog({
    title: 'Descartar entrenamiento',
    message: finished
      ? `«${session.name}» está terminado pero sin guardar. Si lo descartas, no quedará en el historial.`
      : `Tienes «${session.name}» a medias. Si lo descartas, se perderá el progreso de esta sesión.`,
    confirmLabel: 'Descartar',
    cancelLabel: 'Cancelar',
    danger: true
  });
  if (!ok) return;
  clearSession();
  stopTrainTimer();
  releaseWakeLock();
  if (state.route.name === '') renderLibrary();
  toast('Sesión descartada');
}

function adjustResultRounds(delta) {
  const input = $('#result-rounds');
  if (!input) return;
  const current = clampInt(input.value, 0, 999);
  input.value = String(clampInt(current + delta, 0, 999));
}

async function saveResultFromSheet() {
  if (!session || session.status !== 'finished') return;
  let rounds = session.rounds;
  if (session.format === 'amrap') {
    const input = $('#result-rounds');
    const value = Math.round(Number(input?.value));
    if (!Number.isFinite(value) || value < 0) {
      toast('Indica un número de rondas válido.');
      return;
    }
    rounds = Math.min(999, value);
  } else {
    rounds = session.targetRounds;
  }

  if (!routineById(session.routineId)) {
    toast('La rutina ya no existe.');
    clearSession();
    closeSheet();
    go('#/');
    return;
  }

  const note = String($('#result-note')?.value || '').trim().slice(0, MAX_NOTE_LENGTH);
  const result = {
    id: uid(),
    routineId: session.routineId,
    date: session.finishedAt || Date.now(),
    format: session.format,
    timeCapSec: session.timeCapSec ?? null,
    targetRounds: session.targetRounds ?? null,
    rounds,
    durationSec: session.format === 'rounds' ? (session.durationSec ?? null) : null,
    note
  };
  const routineId = session.routineId;

  try {
    await idbPut('results', result);
    clearSession();
    closeSheet();
    stopTrainTimer();
    releaseWakeLock();
    await reloadData();
    go(`#/routine/${routineId}`);
    toast('Resultado guardado');
  } catch (error) {
    console.error(error);
    toast('No se pudo guardar el resultado.');
  }
}

async function discardSession() {
  if (!session) return;
  const routineId = session.routineId;
  clearSession();
  closeSheet();
  stopTrainTimer();
  releaseWakeLock();
  if (routineById(routineId)) go(`#/routine/${routineId}`);
  else go('#/');
  toast('Sesión descartada');
}

/* ---------- Hojas y diálogos ---------- */

function openSheet(html, options = {}) {
  const root = $('#sheet-root');
  if (!root) return;
  root.innerHTML = `
    <div class="sheet-backdrop" data-sheet-backdrop></div>
    <div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  root.classList.add('open');
  root.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sheet-open');
  const appRoot = $('#app');
  if (appRoot) appRoot.inert = true;

  if (options.closeOnBackdrop) {
    root.querySelector('[data-sheet-backdrop]')?.addEventListener('click', closeSheet);
  }
  if (sheetEscHandler) document.removeEventListener('keydown', sheetEscHandler);
  sheetEscHandler = (event) => {
    if (event.key === 'Escape') closeSheet();
  };
  document.addEventListener('keydown', sheetEscHandler);

  window.setTimeout(() => {
    const selector = options.focusSelector;
    const focusTarget = selector ? root.querySelector(selector) : root.querySelector('input, textarea, button');
    if (focusTarget) focusTarget.focus();
  }, 40);
}

function closeSheet() {
  const root = $('#sheet-root');
  if (!root) return;
  root.classList.remove('open');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
  document.body.classList.remove('sheet-open');
  const appRoot = $('#app');
  if (appRoot) appRoot.inert = false;
  if (sheetEscHandler) {
    document.removeEventListener('keydown', sheetEscHandler);
    sheetEscHandler = null;
  }
}

function confirmDialog({ title, message, confirmLabel = 'Aceptar', cancelLabel = 'Cancelar', danger = false }) {
  return new Promise((resolve) => {
    let settled = false;
    let localEsc = null;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (localEsc) document.removeEventListener('keydown', localEsc);
      closeSheet();
      resolve(value);
    };

    openSheet(`
      <div class="sheet-grab"></div>
      <h2>${esc(title)}</h2>
      <p class="sheet-message">${esc(message)}</p>
      <div class="sheet-actions">
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-lg" data-confirm>${esc(confirmLabel)}</button>
        <button class="btn btn-ghost" data-cancel>${esc(cancelLabel)}</button>
      </div>`, { focusSelector: '[data-cancel]' });

    $('#sheet-root [data-confirm]')?.addEventListener('click', () => finish(true));
    $('#sheet-root [data-cancel]')?.addEventListener('click', () => finish(false));
    $('#sheet-root [data-sheet-backdrop]')?.addEventListener('click', () => finish(false));

    localEsc = (event) => {
      if (event.key === 'Escape') finish(false);
    };
    document.addEventListener('keydown', localEsc);
  });
}

function openResultSheet() {
  if (!session || session.status !== 'finished') return;
  const isAmrap = session.format === 'amrap';
  openSheet(`
    <div class="sheet-grab"></div>
    <button class="icon-btn sheet-close" data-action="sheet-close" aria-label="Cerrar">${ICONS.close}</button>
    <h2>${isAmrap ? '¡Tiempo!' : '¡Completada!'}</h2>
    <p class="sheet-sub">${esc(session.name)}</p>
    <div class="sheet-body">
      ${isAmrap ? `
        <div>
          <label class="field-label" for="result-rounds">Rondas completadas</label>
          <div class="result-rounds">
            <button type="button" class="step-btn" data-action="result-minus" aria-label="Restar una ronda">−</button>
            <input id="result-rounds" type="number" inputmode="numeric" min="0" max="999" value="${session.rounds}">
            <button type="button" class="step-btn" data-action="result-plus" aria-label="Sumar una ronda">+</button>
          </div>
        </div>` : `
        <div class="big-result">${session.targetRounds} <small>/ ${session.targetRounds} rondas</small></div>
        ${session.durationSec ? `<div class="big-time">Tiempo <strong>${fmtClock(session.durationSec)}</strong></div>` : ''}`}
      <div>
        <label class="field-label" for="result-note">Nota (opcional)</label>
        <textarea class="textarea" id="result-note" rows="2" placeholder="Sensaciones, peso usado…"></textarea>
      </div>
    </div>
    <div class="sheet-actions">
      <button class="btn btn-primary btn-lg" data-action="result-save">Guardar resultado</button>
      <button class="btn btn-ghost" data-action="result-discard">Descartar sesión</button>
    </div>`, {
      closeOnBackdrop: false,
      focusSelector: isAmrap ? '#result-rounds' : '[data-action="result-save"]'
    });
}

/* ---------- Ajustes, export e import ---------- */

function renderSettings() {
  const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const canInstall = Boolean(state.deferredPrompt);
  const last = state.meta.lastBackupAt ? fmtDate(state.meta.lastBackupAt, true) : 'Nunca';

  $('#app').innerHTML = `
    <div class="view">
      <header class="appbar">
        <button class="icon-btn" data-action="nav" data-href="#/" aria-label="Volver">${ICONS.back}</button>
        <div class="appbar-title">Ajustes</div>
        <div class="spacer"></div>
      </header>
      <div class="settings">
        <section class="settings-card">
          <h2>Datos</h2>
          <div class="setting-info">
            <strong>Copia de seguridad</strong>
            <span>Última exportación: ${esc(last)}</span>
          </div>
          <button class="btn btn-secondary btn-block" data-action="export-data" style="margin-top:12px">
            ${ICONS.download} Exportar JSON
          </button>
          <button class="btn btn-ghost btn-block" data-action="import-data">
            ${ICONS.upload} Importar JSON
          </button>
          <input type="file" id="import-file" accept="application/json,.json" hidden>
          <p class="field-hint">Importar sustituye todas las rutinas y resultados actuales. Todo se guarda solo en este dispositivo.</p>
        </section>

        <section class="settings-card">
          <h2>Aplicación</h2>
          ${installed ? `
            <div class="setting-row">
              <div class="setting-info"><strong>Instalada</strong><span>Se abre a pantalla completa y funciona sin conexión.</span></div>
            </div>` : canInstall ? `
            <button class="btn btn-primary btn-block" data-action="install-app">${ICONS.install} Instalar en el móvil</button>
            <p class="field-hint" style="margin-top:10px">Añádela a la pantalla de inicio para usarla como una app.</p>` : `
            <div class="setting-info">
              <strong>Instalación manual</strong>
              <span>Abre el menú de Chrome (⋮) y elige «Instalar aplicación» o «Añadir a pantalla de inicio».</span>
            </div>`}
          <div class="setting-row">
            <div class="setting-info"><strong>Sin conexión</strong><span>La app y tus rutinas funcionan sin internet una vez instalada.</span></div>
          </div>
        </section>

        <section class="settings-card">
          <h2>Acerca de</h2>
          <div class="setting-row">
            <div class="setting-info"><strong>AMRAP KB</strong><span>Versión ${APP_VERSION} · Uso personal, sin cuentas ni servidores.</span></div>
          </div>
        </section>

        <div class="settings-version">Hecha para entrenar con pesa rusa.</div>
      </div>
    </div>`;

  const fileInput = $('#import-file');
  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      fileInput.value = '';
      if (file) handleImportFile(file);
    });
  }

  state.viewCleanup = () => { state.viewCleanup = null; };
}

function buildExport() {
  return {
    app: 'AMRAP KB',
    version: 1,
    exportedAt: new Date().toISOString(),
    routines: state.routines,
    results: state.results,
    settings: {
      lastBackupAt: state.meta.lastBackupAt || null
    }
  };
}

async function doExport() {
  try {
    const now = Date.now();
    const data = buildExport();
    data.settings.lastBackupAt = now;
    const json = JSON.stringify(data, null, 2);
    const filename = `amrap-kb-${new Date(now).toISOString().slice(0, 10)}.json`;
    downloadFile(filename, json);
    await setMeta('lastBackupAt', now);
    toast('Copia exportada');
  } catch (error) {
    console.error(error);
    toast('No se pudo exportar la copia.');
  }
}

function sanitizeRoutine(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!raw.id || typeof raw.id !== 'string') return null;

  const format = raw.format === 'rounds' ? 'rounds' : 'amrap';
  const movements = Array.isArray(raw.movements)
    ? raw.movements.map((movement) => {
        const name = String(movement?.name || '').trim().slice(0, 80);
        const reps = Math.round(Number(movement?.reps));
        const weightKg = numOrNull(movement?.weightKg);
        if (!name || !Number.isFinite(reps) || reps < 1) return null;
        return {
          name,
          reps: Math.min(999, reps),
          weightKg: weightKg && weightKg > 0 ? weightKg : null
        };
      }).filter(Boolean).slice(0, MAX_MOVEMENTS)
    : [];

  if (!movements.length) return null;

  let timeCapSec = null;
  let targetRounds = null;
  if (format === 'amrap') {
    timeCapSec = Math.round(Number(raw.timeCapSec));
    if (!Number.isFinite(timeCapSec) || timeCapSec < 60 || timeCapSec > 180 * 60) return null;
  } else {
    targetRounds = Math.round(Number(raw.targetRounds));
    if (!Number.isFinite(targetRounds) || targetRounds < 1 || targetRounds > 50) return null;
  }

  const weightKg = numOrNull(raw.weightKg);
  const name = String(raw.name || '').trim().slice(0, 90) ||
    autoName({ format, timeCapMin: timeCapSec ? timeCapSec / 60 : 0, targetRounds, movements });

  return {
    id: raw.id,
    name,
    format,
    timeCapSec,
    targetRounds,
    weightKg: weightKg && weightKg > 0 ? weightKg : null,
    movements,
    notes: String(raw.notes || '').trim().slice(0, MAX_NOTE_LENGTH),
    sourceUrl: safeUrl(raw.sourceUrl),
    favorite: Boolean(raw.favorite),
    createdAt: Number(raw.createdAt) || Date.now(),
    updatedAt: Number(raw.updatedAt) || Date.now()
  };
}

function sanitizeResult(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!raw.id || typeof raw.id !== 'string' || !raw.routineId || typeof raw.routineId !== 'string') return null;

  const format = raw.format === 'rounds' ? 'rounds' : 'amrap';
  const rounds = Math.round(Number(raw.rounds));
  if (!Number.isFinite(rounds) || rounds < 0) return null;

  return {
    id: raw.id,
    routineId: raw.routineId,
    date: Number(raw.date) || Date.now(),
    format,
    timeCapSec: numOrNull(raw.timeCapSec),
    targetRounds: numOrNull(raw.targetRounds),
    rounds: Math.min(999, rounds),
    durationSec: Number(raw.durationSec) > 0 ? Math.round(Number(raw.durationSec)) : null,
    note: String(raw.note || '').trim().slice(0, MAX_NOTE_LENGTH)
  };
}

async function handleImportFile(file) {
  try {
    if (file.size > 10 * 1024 * 1024) throw new Error('Archivo demasiado grande');
    const text = await file.text();
    const data = JSON.parse(text);
    if (!data || data.app !== 'AMRAP KB' || !Array.isArray(data.routines) || !Array.isArray(data.results)) {
      throw new Error('Formato no válido');
    }

    const routines = [];
    const seenRoutines = new Set();
    data.routines.forEach((raw) => {
      const routine = sanitizeRoutine(raw);
      if (routine && !seenRoutines.has(routine.id)) {
        seenRoutines.add(routine.id);
        routines.push(routine);
      }
    });

    const results = [];
    const seenResults = new Set();
    data.results.forEach((raw) => {
      const result = sanitizeResult(raw);
      if (result && seenRoutines.has(result.routineId) && !seenResults.has(result.id)) {
        seenResults.add(result.id);
        results.push(result);
      }
    });

    if (data.routines.length && !routines.length) throw new Error('La copia no contiene rutinas válidas');

    const ok = await confirmDialog({
      title: 'Importar copia',
      message: `Se sustituirán las ${state.routines.length} rutinas y ${state.results.length} resultados actuales por ${routines.length} rutinas y ${results.length} resultados.`,
      confirmLabel: 'Importar y sustituir',
      cancelLabel: 'Cancelar',
      danger: true
    });
    if (!ok) return;

    const lastBackup = Number(data.settings?.lastBackupAt) || Date.now();
    await replaceDatabase(routines, results, [{ key: 'lastBackupAt', value: lastBackup }]);
    clearSession();
    state.query = '';
    state.formatFilter = 'all';
    state.favoritesOnly = false;
    state.durationFilter = 0;
    await reloadData();
    go('#/');
    toast('Copia importada');
  } catch (error) {
    console.error(error);
    toast('Ese archivo no es una copia válida de AMRAP KB.');
  }
}

async function promptInstall() {
  const prompt = state.deferredPrompt;
  if (!prompt) {
    toast('Abre el menú de Chrome y elige «Instalar aplicación».');
    return;
  }
  state.deferredPrompt = null;
  try {
    prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === 'accepted') toast('Instalando la app…');
  } catch (error) {
    console.error(error);
  }
  if (state.route.name === 'settings') renderSettings();
}

/* ---------- PWA ---------- */

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  state.deferredPrompt = event;
  if (state.route.name === 'settings') renderSettings();
});

window.addEventListener('appinstalled', () => {
  state.deferredPrompt = null;
  toast('App instalada');
  if (state.route.name === 'settings') renderSettings();
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (state.reloading) {
      state.reloading = false;
      location.reload();
    }
  });
}

async function setupServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.register('./sw.js');
    state.swReg = registration;

    if (registration.waiting && navigator.serviceWorker.controller) {
      showUpdateBar();
    }
    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          showUpdateBar();
        }
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        registration.update().catch(() => {});
      }
    });
  } catch (error) {
    console.warn('Service worker no disponible:', error);
  }
}

function showUpdateBar() {
  const bar = $('#update-bar');
  if (bar) bar.hidden = false;
}

function applyUpdate() {
  if (state.swReg?.waiting) {
    state.reloading = true;
    state.swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
  } else {
    location.reload();
  }
}

/* ---------- Visibilidad ---------- */

function onVisibilityChange() {
  syncActiveTime();
  if (document.visibilityState !== 'visible') {
    releaseWakeLock();
    return;
  }
  if (state.route.name !== 'train' || !session) return;
  requestWakeLock();
  if (session.status === 'active' && session.format === 'rounds' && session.restUntil) {
    if (restRemainingMs() <= 0) endRest();
    else startTrainTimer();
  }
  if (session.status === 'active' && session.format === 'amrap' && !session.paused) {
    if (sessionRemainingMs() <= 0) {
      finishSession();
    } else {
      updateTrainingDynamic();
    }
  }
}

/* ---------- Acciones globales ---------- */

document.addEventListener('click', async (event) => {
  const element = event.target.closest('[data-action]');
  if (!element) return;
  const action = element.dataset.action;

  try {
    switch (action) {
      case 'go-new':
        go('#/new');
        break;
      case 'go-settings':
        go('#/settings');
        break;
      case 'nav':
        go(element.dataset.href || '#/');
        break;
      case 'filter-all':
        state.formatFilter = 'all';
        state.favoritesOnly = false;
        state.durationFilter = 0;
        refreshRoutineList();
        break;
      case 'filter-amrap':
        state.formatFilter = state.formatFilter === 'amrap' ? 'all' : 'amrap';
        state.favoritesOnly = false;
        refreshRoutineList();
        break;
      case 'filter-rounds':
        state.formatFilter = state.formatFilter === 'rounds' ? 'all' : 'rounds';
        state.favoritesOnly = false;
        if (state.formatFilter === 'rounds') state.durationFilter = 0;
        refreshRoutineList();
        break;
      case 'filter-favs':
        state.favoritesOnly = !state.favoritesOnly;
        refreshRoutineList();
        break;
      case 'clear-filters':
        clearFilters();
        break;
      case 'toggle-fav':
        await toggleFavorite(element.dataset.id);
        break;
      case 'resume-session':
        if (session) go(`#/train/${session.routineId}`);
        break;
      case 'backup-now':
        await doExport();
        if (state.route.name === '') renderLibrary();
        break;
      case 'banner-discard':
        await discardFromBanner();
        break;
      case 'backup-snooze':
        await setMeta('backupSnoozeUntil', Date.now() + SNOOZE_DAYS * 86400000);
        if (state.route.name === '') renderLibrary();
        break;
      case 'train':
        await startTrainingFlow(element.dataset.id);
        break;
      case 'delete-result':
        await deleteResultFlow(element.dataset.id);
        break;
      case 'set-format':
        setFormat(element.dataset.format);
        break;
      case 'set-time':
        setTime(Number(element.dataset.min));
        break;
      case 'target-dec':
        stepTarget(-1);
        break;
      case 'target-inc':
        stepTarget(1);
        break;
      case 'add-movement':
        addMovement();
        break;
      case 'remove-movement':
        removeMovement(Number(element.dataset.index));
        break;
      case 'move-up':
        moveMovement(Number(element.dataset.index), -1);
        break;
      case 'move-down':
        moveMovement(Number(element.dataset.index), 1);
        break;
      case 'regenerate-name':
        regenerateName();
        break;
      case 'form-back':
        await formBack();
        break;
      case 'save-routine':
        await saveRoutineForm();
        break;
      case 'delete-routine':
        await deleteRoutineFlow(element.dataset.id);
        break;
      case 'round-plus':
        changeRounds(1);
        break;
      case 'round-minus':
        changeRounds(-1);
        break;
      case 'rest-skip':
        endRest({ notify: false });
        break;
      case 'toggle-ex-layout':
        toggleExLayout();
        break;
      case 'train-pause':
        if (session?.paused) resumeSessionTimer();
        else pauseSession();
        break;
      case 'train-terminate':
        await terminateTraining();
        break;
      case 'train-back':
        await leaveTraining();
        break;
      case 'train-force': {
        const routine = routineById(element.dataset.id);
        if (routine) {
          clearSession();
          startSession(routine);
          renderTraining(routine.id);
        }
        break;
      }
      case 'open-result':
        openResultSheet();
        break;
      case 'discard-session':
        await discardSession();
        break;
      case 'result-save':
        await saveResultFromSheet();
        break;
      case 'result-discard':
        await discardSession();
        break;
      case 'result-minus':
        adjustResultRounds(-1);
        break;
      case 'result-plus':
        adjustResultRounds(1);
        break;
      case 'sheet-close':
        closeSheet();
        break;
      case 'export-data':
        await doExport();
        if (state.route.name === 'settings') renderSettings();
        break;
      case 'import-data':
        $('#import-file')?.click();
        break;
      case 'install-app':
        await promptInstall();
        break;
      case 'update-app':
        applyUpdate();
        break;
      case 'dismiss-update': {
        const bar = $('#update-bar');
        if (bar) bar.hidden = true;
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error(error);
    toast('Algo ha fallado. Inténtalo de nuevo.');
  }
});

async function startTrainingFlow(id) {
  const routine = routineById(id);
  if (!routine) return;

  if (session && session.routineId !== id) {
    const other = routineById(session.routineId);
    const ok = await confirmDialog({
      title: 'Sesión en curso',
      message: `Tienes una sesión sin terminar${other ? ` de «${other.name}»` : ''}. ¿Descartarla y empezar esta?`,
      confirmLabel: 'Descartar y empezar',
      cancelLabel: 'Cancelar',
      danger: true
    });
    if (!ok) return;
    clearSession();
  }

  if (!session) startSession(routine);
  go(`#/train/${id}`);
}

async function deleteResultFlow(resultId) {
  const result = state.results.find((item) => item.id === resultId);
  if (!result) return;
  const ok = await confirmDialog({
    title: 'Borrar resultado',
    message: 'Se eliminará este resultado del historial. No se puede deshacer.',
    confirmLabel: 'Borrar',
    cancelLabel: 'Cancelar',
    danger: true
  });
  if (!ok) return;
  try {
    await idbDelete('results', resultId);
    await reloadData();
    if (state.route.name === 'routine') renderDetail(state.route.id);
    toast('Resultado borrado');
  } catch (error) {
    console.error(error);
    toast('No se pudo borrar el resultado.');
  }
}

/* ---------- Arranque ---------- */

async function init() {
  try {
    await loadData();
  } catch (error) {
    console.error(error);
    $('#app').innerHTML = `
      <div class="view">
        <div class="empty">
          <div class="empty-icon">${ICONS.kettlebell}</div>
          <h2>No se pudo abrir la base de datos</h2>
          <p>Prueba a recargar la página. Si el problema continúa, revisa que el navegador permita almacenamiento local.</p>
        </div>
      </div>`;
    return;
  }

  loadStoredSession();
  validateSession();

  window.addEventListener('hashchange', router);
  document.addEventListener('visibilitychange', onVisibilityChange);
  document.addEventListener('pointerover', showDurTip);
  document.addEventListener('click', showDurTip);
  document.addEventListener('focusin', showDurTip);

  setupServiceWorker();
  await router();

  if (navigator.storage?.persist) {
    navigator.storage.persist().catch(() => {});
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
