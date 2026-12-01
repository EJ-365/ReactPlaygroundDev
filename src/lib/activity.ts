type Day = { ms: number; keys: number; chars?: number }
import { toastStore } from './toast'

type Activity = { days: Record<string, Day>; best: number; bestWpm: number; freezes: number; frozen: string[]; awarded: string }

const KEY = 'react-playground.activity'
const IDLE_GAP = 60_000
const KEEP_DAYS = 120
const MAX_FREEZES = 2

const listeners = new Set<() => void>()
let data: Activity = load()
let snapshot = summarize()
let lastTick = 0
let saveTimer = 0

function load(): Activity {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Activity | null
    if (raw && typeof raw === 'object' && raw.days)
      return {
        days: raw.days,
        best: Number(raw.best) || 0,
        bestWpm: Number(raw.bestWpm) || 0,
        freezes: Math.min(MAX_FREEZES, Math.max(0, Number(raw.freezes) || 0)),
        frozen: Array.isArray(raw.frozen) ? raw.frozen.filter((key) => typeof key === 'string').slice(-60) : [],
        awarded: typeof raw.awarded === 'string' ? raw.awarded : '',
      }
  } catch {
    /* ignore corrupt data */
  }
  return { days: {}, best: 0, bestWpm: 0, freezes: 0, frozen: [], awarded: '' }
}

export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function shift(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** Days in a row with edits. Frozen days keep the chain without counting, and unused freezes cover days you haven't made up yet. */
function streakFrom(source: Activity) {
  let cursor = new Date()
  if (!source.days[dayKey(cursor)]?.keys) cursor = shift(cursor, -1)
  let count = 0
  let spare = source.freezes
  for (let guard = 0; guard < KEEP_DAYS + 60; guard += 1) {
    const key = dayKey(cursor)
    if (source.days[key]?.keys) count += 1
    else if (source.frozen.includes(key)) {
      /* frozen day: chain continues */
    } else if (spare > 0 && count === 0 && hasEarlier(source, cursor)) spare -= 1
    else break
    cursor = shift(cursor, -1)
  }
  return count
}

function hasEarlier(source: Activity, before: Date) {
  const key = dayKey(before)
  return Object.keys(source.days).some((day) => day < key && source.days[day].keys > 0)
}

/** On the first edit of a day, spend freezes on the days missed since the last active day. */
function spendFreezes(today: string) {
  if (!data.freezes) return
  const keys = Object.keys(data.days).filter((key) => key < today && data.days[key].keys > 0).sort()
  const last = keys[keys.length - 1]
  if (!last) return
  const missed: string[] = []
  for (let cursor = shift(new Date(), -1); dayKey(cursor) > last; cursor = shift(cursor, -1)) {
    if (!data.frozen.includes(dayKey(cursor))) missed.push(dayKey(cursor))
    if (missed.length > data.freezes) return
  }
  if (!missed.length) return
  data.freezes -= missed.length
  data.frozen = [...data.frozen, ...missed].slice(-60)
  persist(true)
  toastStore.push({ tone: 'info', title: `Streak freeze used${missed.length > 1 ? ` ×${missed.length}` : ''}`, body: `You missed ${missed.length === 1 ? 'a day' : `${missed.length} days`}, but your streak is safe. ${data.freezes} freeze${data.freezes === 1 ? '' : 's'} left.` }, 6500)
}

function summarize() {
  const today = data.days[dayKey()] ?? { ms: 0, keys: 0 }
  const streak = streakFrom(data)
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = shift(new Date(), index - 6)
    return { key: dayKey(date), label: date.toLocaleDateString(undefined, { weekday: 'narrow' }), ms: data.days[dayKey(date)]?.ms ?? 0 }
  })
  const now = new Date()
  const heat = Array.from({ length: 78 + now.getDay() }, (_, index) => {
    const date = shift(now, index - 77 - now.getDay())
    const key = dayKey(date)
    return { key, ms: data.days[key]?.ms ?? 0, frozen: data.frozen.includes(key) }
  })
  const active = Object.values(data.days).filter((day) => day.keys > 0).length
  const wpm = wpmOf(today)
  return { today, streak, best: Math.max(data.best, streak), week, heat, active, wpm, bestWpm: Math.max(data.bestWpm, wpm), freezes: data.freezes }
}

function wpmOf(day: Day) {
  if (day.ms < 60_000 || !day.chars) return 0
  return Math.min(250, Math.round(day.chars / 5 / (day.ms / 60_000)))
}

let dirty = false

function write() {
  window.clearTimeout(saveTimer)
  if (!dirty) return
  dirty = false
  const cutoff = dayKey(shift(new Date(), -KEEP_DAYS))
  for (const key of Object.keys(data.days)) if (key < cutoff) delete data.days[key]
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* storage full or blocked */
  }
}

function persist(now = false) {
  dirty = true
  window.clearTimeout(saveTimer)
  if (now) write()
  else saveTimer = window.setTimeout(write, 4000)
}

if (typeof window !== 'undefined') window.addEventListener('pagehide', write)

export const activityStore = {
  get: () => snapshot,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  record(keys = 1, chars = 0) {
    const now = Date.now()
    const key = dayKey()
    if (!data.days[key]?.keys) spendFreezes(key)
    const day = (data.days[key] ??= { ms: 0, keys: 0 })
    if (lastTick && now - lastTick < IDLE_GAP) day.ms += now - lastTick
    lastTick = now
    day.keys += keys
    day.chars = (day.chars ?? 0) + chars
    if (day.ms >= 120_000) data.bestWpm = Math.max(data.bestWpm, wpmOf(day))
    const before = snapshot
    const streak = streakFrom(data)
    data.best = Math.max(data.best, streak)
    if (streak > 0 && streak % 7 === 0 && data.awarded !== key && data.freezes < MAX_FREEZES) {
      data.freezes += 1
      data.awarded = key
      toastStore.push({ tone: 'achievement', title: 'You earned a streak freeze', body: `${streak} days in a row! If you miss a day, a freeze keeps your streak alive. You have ${data.freezes}.` }, 6500)
    }
    snapshot = summarize()
    persist()
    if (before.streak !== snapshot.streak || Math.floor(before.today.ms / 60_000) !== Math.floor(snapshot.today.ms / 60_000) || before.today.keys !== snapshot.today.keys || before.wpm !== snapshot.wpm || before.freezes !== snapshot.freezes) listeners.forEach((listener) => listener())
  },
}

export function formatDuration(ms: number) {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 1) return '<1 min'
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}
