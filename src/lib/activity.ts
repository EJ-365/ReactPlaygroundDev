type Day = { ms: number; keys: number; chars?: number }
type Activity = { days: Record<string, Day>; best: number; bestWpm: number }

const KEY = 'react-playground.activity'
const IDLE_GAP = 60_000
const KEEP_DAYS = 120

const listeners = new Set<() => void>()
let data: Activity = load()
let snapshot = summarize()
let lastTick = 0
let saveTimer = 0

function load(): Activity {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Activity | null
    if (raw && typeof raw === 'object' && raw.days) return { days: raw.days, best: Number(raw.best) || 0, bestWpm: Number(raw.bestWpm) || 0 }
  } catch {
    /* ignore corrupt data */
  }
  return { days: {}, best: 0, bestWpm: 0 }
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
  const now = new Date()
  const heat = Array.from({ length: 78 + now.getDay() }, (_, index) => {
    const date = shift(now, index - 77 - now.getDay())
    const key = dayKey(date)
    return { key, ms: data.days[key]?.ms ?? 0 }
  })
  const active = Object.values(data.days).filter((day) => day.keys > 0).length
  const wpm = wpmOf(today)
  return { today, streak, best: Math.max(data.best, streak), week, heat, active, wpm, bestWpm: Math.max(data.bestWpm, wpm) }
}

function wpmOf(day: Day) {
  if (day.ms < 60_000 || !day.chars) return 0
  return Math.min(250, Math.round(day.chars / 5 / (day.ms / 60_000)))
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
  record(keys = 1, chars = 0) {
    const now = Date.now()
    const key = dayKey()
    const day = (data.days[key] ??= { ms: 0, keys: 0 })
    if (lastTick && now - lastTick < IDLE_GAP) day.ms += now - lastTick
    lastTick = now
    day.keys += keys
    day.chars = (day.chars ?? 0) + chars
    if (day.ms >= 120_000) data.bestWpm = Math.max(data.bestWpm, wpmOf(day))
    const before = snapshot
    data.best = Math.max(data.best, streakFrom(data.days))
    snapshot = summarize()
    persist()
    if (before.streak !== snapshot.streak || Math.floor(before.today.ms / 60_000) !== Math.floor(snapshot.today.ms / 60_000) || before.today.keys !== snapshot.today.keys || before.wpm !== snapshot.wpm) listeners.forEach((listener) => listener())
  },
}

export function formatDuration(ms: number) {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 1) return '<1 min'
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}
