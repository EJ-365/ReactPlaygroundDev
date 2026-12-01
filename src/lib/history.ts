export type Snapshot = { at: number; text: string; reason: string }

const DB_NAME = 'react-playground-history'
const STORE = 'files'
const MAX_SNAPSHOTS = 50
const MAX_CHARS = 1_500_000
const MERGE_GAP = 60_000
const PAUSE = 2000

const cache = new Map<string, Snapshot[]>()
const seen = new Set<string>()
const timers = new Map<string, number>()
const listeners = new Set<() => void>()
let version = 0
let dbPromise: Promise<IDBDatabase | null> | null = null

const keyOf = (workspace: string, path: string) => `${workspace}:${path}`

function emit() {
  version += 1
  listeners.forEach((listener) => listener())
}

function db() {
  dbPromise ??= new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, 1)
      request.onupgradeneeded = () => request.result.createObjectStore(STORE)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
  return dbPromise
}

async function request<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  const database = await db()
  if (!database) return undefined
  return new Promise((resolve) => {
    try {
      const req = run(database.transaction(STORE, mode).objectStore(STORE))
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(undefined)
    } catch {
      resolve(undefined)
    }
  })
}

async function load(key: string) {
  const hit = cache.get(key)
  if (hit) return hit
  const stored = await request<Snapshot[]>('readonly', (store) => store.get(key) as IDBRequest<Snapshot[]>)
  const list = cache.get(key) ?? (Array.isArray(stored) ? stored : [])
  cache.set(key, list)
  return list
}

function trim(list: Snapshot[]) {
  const kept: Snapshot[] = []
  let chars = 0
  for (const snap of list) {
    chars += snap.text.length
    if (kept.length >= MAX_SNAPSHOTS || (kept.length > 0 && chars > MAX_CHARS)) break
    kept.push(snap)
  }
  return kept
}

async function record(workspace: string, path: string, text: string, reason: string) {
  const key = keyOf(workspace, path)
  const list = await load(key)
  const last = list[0]
  if (last?.text === text) return
  const now = Date.now()
  const next = reason === 'Edited' && last?.reason === 'Edited' && now - last.at < MERGE_GAP && list.length > 1 ? [{ at: now, text, reason }, ...list.slice(1)] : [{ at: now, text, reason }, ...list]
  const kept = trim(next)
  cache.set(key, kept)
  emit()
  await request('readwrite', (store) => store.put(kept, key))
}

export const historyStore = {
  version: () => version,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  list: (workspace: string, path: string) => load(keyOf(workspace, path)),
  record,
  /** Keeps the version from before the first edit of this visit, then one version per pause in typing (merged within a minute). */
  edited(workspace: string, path: string, before: string, after: string) {
    const key = keyOf(workspace, path)
    if (!seen.has(key)) {
      seen.add(key)
      void record(workspace, path, before, 'Before your edits')
    }
    window.clearTimeout(timers.get(key))
    timers.set(key, window.setTimeout(() => void record(workspace, path, after, 'Edited'), PAUSE))
  },
  recordAll(workspace: string, files: Record<string, string>, reason: string) {
    return Promise.all(Object.entries(files).map(([path, text]) => record(workspace, path, text, reason)))
  },
  async paths(workspace: string) {
    const keys = (await request<IDBValidKey[]>('readonly', (store) => store.getAllKeys())) ?? []
    const prefix = `${workspace}:`
    const all = new Set([...keys.map(String), ...cache.keys()].filter((key) => key.startsWith(prefix)).map((key) => key.slice(prefix.length)))
    return [...all].sort()
  },
  async remove(workspace: string, path: string) {
    const key = keyOf(workspace, path)
    cache.set(key, [])
    emit()
    await request('readwrite', (store) => store.delete(key))
  },
}

/** Rough line-level change count between two versions (lines added, lines removed). */
export function lineChanges(older: string, newer: string) {
  const counts = new Map<string, number>()
  for (const line of older.split('\n')) counts.set(line, (counts.get(line) ?? 0) + 1)
  let added = 0
  for (const line of newer.split('\n')) {
    const left = counts.get(line) ?? 0
    if (left > 0) counts.set(line, left - 1)
    else added += 1
  }
  let removed = 0
  for (const left of counts.values()) removed += left
  return { added, removed }
}
