type Day = { ms: number; keys: number }
type Activity = { days: Record<string, Day>; best: number }

const KEY = 'react-playground.activity'
const IDLE_GAP = 60_000
const KEEP_DAYS = 60

const listeners = new Set<() => void>()
let data: Activity = load()
let snapshot = summarize()
let lastTick = 0
let saveTimer = 0

function load(): Activity {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Activity | null
    if (raw && typeof raw === 'object' && raw.days) return { days: raw.days, best: Number(raw.best) || 0 }
  } catch {
    /* ignore corrupt data */
  }
  return { days: {}, best: 0 }
}

export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function shift(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function streakFrom(days: Record<string, Day>) {
  let cursor = new Date()
  if (!days[dayKey(cursor)]?.keys) cursor = shift(cursor, -1)
  let count = 0
  while (days[dayKey(cursor)]?.keys) {
    count += 1
    cursor = shift(cursor, -1)
  }
  return count
}

function summarize() {
  const today = data.days[dayKey()] ?? { ms: 0, keys: 0 }
  const streak = streakFrom(data.days)
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = shift(new Date(), index - 6)
    return { key: dayKey(date), label: date.toLocaleDateString(undefined, { weekday: 'narrow' }), ms: data.days[dayKey(date)]?.ms ?? 0 }
  })
  return { today, streak, best: Math.max(data.best, streak), week }
}

function persist() {
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    const cutoff = dayKey(shift(new Date(), -KEEP_DAYS))
    for (const key of Object.keys(data.days)) if (key < cutoff) delete data.days[key]
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      /* storage full or blocked */
    }
  }, 4000)
}

export const activityStore = {
  get: () => snapshot,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  record(keys = 1) {
    const now = Date.now()
    const key = dayKey()
    const day = (data.days[key] ??= { ms: 0, keys: 0 })
    if (lastTick && now - lastTick < IDLE_GAP) day.ms += now - lastTick
    lastTick = now
    day.keys += keys
    const before = snapshot
    data.best = Math.max(data.best, streakFrom(data.days))
    snapshot = summarize()
    persist()
    if (before.streak !== snapshot.streak || Math.floor(before.today.ms / 60_000) !== Math.floor(snapshot.today.ms / 60_000) || before.today.keys !== snapshot.today.keys) listeners.forEach((listener) => listener())
  },
}

export function formatDuration(ms: number) {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 1) return '<1 min'
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}
