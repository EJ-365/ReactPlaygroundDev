/** A tiny local Git: commits are full snapshots of the project, kept per workspace in IndexedDB. */
export type Commit = { id: string; message: string; at: number; files: Record<string, string> }
export type ChangeStatus = 'M' | 'A' | 'D'
export type Change = { path: string; status: ChangeStatus }

const DB_NAME = 'react-playground-scm'
const STORE = 'repos'
const MAX_COMMITS = 100
const MAX_CHARS = 6_000_000

const repos = new Map<string, Commit[]>()
const loading = new Map<string, Promise<Commit[]>>()
const listeners = new Set<() => void>()
let version = 0
let dbPromise: Promise<IDBDatabase | null> | null = null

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

async function read(workspace: string) {
  const database = await db()
  if (!database) return undefined
  return new Promise<Commit[] | undefined>((resolve) => {
    try {
      const req = database.transaction(STORE, 'readonly').objectStore(STORE).get(workspace)
      req.onsuccess = () => resolve(Array.isArray(req.result) ? (req.result as Commit[]) : undefined)
      req.onerror = () => resolve(undefined)
    } catch {
      resolve(undefined)
    }
  })
}

async function write(workspace: string, commits: Commit[]) {
  const database = await db()
  if (!database) return
  try {
    database.transaction(STORE, 'readwrite').objectStore(STORE).put(commits, workspace)
  } catch {
    /* storage blocked */
  }
}

function trim(commits: Commit[]) {
  let list = commits.slice(-MAX_COMMITS)
  const size = (commit: Commit) => Object.values(commit.files).reduce((sum, text) => sum + text.length, 0)
  while (list.length > 1 && list.reduce((sum, commit) => sum + size(commit), 0) > MAX_CHARS) list = list.slice(1)
  return list
}

const hex = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), (byte) => byte.toString(16).padStart(2, '0')).join('')

function save(workspace: string, commits: Commit[]) {
  const list = trim(commits)
  repos.set(workspace, list)
  void write(workspace, list)
  emit()
  return list
}

export function changesBetween(base: Record<string, string> | null, files: Record<string, string>): Change[] {
  if (!base) return []
  const out: Change[] = []
  for (const [path, text] of Object.entries(files)) {
    if (base[path] == null) out.push({ path, status: 'A' })
    else if (base[path] !== text) out.push({ path, status: 'M' })
  }
  for (const path of Object.keys(base)) if (files[path] == null) out.push({ path, status: 'D' })
  return out.sort((a, b) => a.path.localeCompare(b.path))
}

export const scmStore = {
  version: () => version,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  /** Loads the repo, creating an "Initial commit" from the current files the first time. */
  open(workspace: string, files: () => Record<string, string>) {
    if (repos.has(workspace)) return Promise.resolve(repos.get(workspace)!)
    let pending = loading.get(workspace)
    if (!pending) {
      pending = read(workspace).then((stored) => {
        if (repos.has(workspace)) return repos.get(workspace)!
        if (stored?.length) {
          repos.set(workspace, stored)
          emit()
          return stored
        }
        return save(workspace, [{ id: hex(), message: 'Initial commit', at: Date.now(), files: { ...files() } }])
      })
      loading.set(workspace, pending)
    }
    return pending
  },
  ready: (workspace: string) => repos.has(workspace),
  log: (workspace: string) => [...(repos.get(workspace) ?? [])].reverse(),
  head(workspace: string): Commit | null {
    const list = repos.get(workspace)
    return list?.length ? list[list.length - 1] : null
  },
  headFiles(workspace: string) {
    return scmStore.head(workspace)?.files ?? null
  },
  changes(workspace: string, files: Record<string, string>) {
    return changesBetween(scmStore.headFiles(workspace), files)
  },
  commit(workspace: string, files: Record<string, string>, message: string): Commit | null {
    const list = repos.get(workspace)
    if (!list) return null
    if (!changesBetween(scmStore.headFiles(workspace), files).length) return null
    const commit: Commit = { id: hex(), message: message.trim() || 'Update', at: Date.now(), files: { ...files } }
    save(workspace, [...list, commit])
    return commit
  },
  /** Removes the last commit and returns it, keeping your files as they are (git reset --soft HEAD~1). */
  undo(workspace: string): Commit | null {
    const list = repos.get(workspace)
    if (!list || list.length < 2) return null
    const last = list[list.length - 1]
    save(workspace, list.slice(0, -1))
    return last
  },
  parent(workspace: string, id: string): Commit | null {
    const list = repos.get(workspace) ?? []
    const index = list.findIndex((commit) => commit.id === id)
    return index > 0 ? list[index - 1] : null
  },
}
