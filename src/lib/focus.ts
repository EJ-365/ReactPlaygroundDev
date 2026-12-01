import { activityStore } from './activity'
import { progressStore } from './progress'
import { settingsStore } from './settings'
import { toastStore } from './toast'

type Phase = 'idle' | 'focus' | 'break'
type Saved = { phase: Phase; endsAt: number; left: number; paused: boolean; minutes: number; startKeys?: number; task?: string; review?: string }

const KEY = 'react-playground.focus'
const TASK_KEY = 'react-playground.focus-task'
const BREAKS: Record<number, number> = { 5: 1, 15: 3, 25: 5, 50: 10 }

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null
    if (raw && (raw.phase === 'focus' || raw.phase === 'break')) return raw
  } catch {
    /* ignore */
  }
  return { phase: 'idle', endsAt: 0, left: 0, paused: false, minutes: 25 }
}

let state = load()
let draft = (() => {
  try {
    return localStorage.getItem(TASK_KEY) ?? ''
  } catch {
    return ''
  }
})()

function saveDraft(text: string) {
  draft = text.slice(0, 120)
  try {
    if (draft) localStorage.setItem(TASK_KEY, draft)
    else localStorage.removeItem(TASK_KEY)
  } catch {
    /* ignore */
  }
}
let timer = 0
const listeners = new Set<() => void>()
let snapshot = view()

function remaining() {
  if (state.phase === 'idle') return settingsStore.get().focusMinutes * 60_000
  return state.paused ? state.left : Math.max(0, state.endsAt - Date.now())
}

function view() {
  const total = (state.phase === 'break' ? BREAKS[state.minutes] ?? 5 : state.phase === 'focus' ? state.minutes : settingsStore.get().focusMinutes) * 60_000
  const left = remaining()
  return { phase: state.phase, paused: state.paused, left, total, label: clock(left), task: state.task ?? '', review: state.review ?? '', draft }
}

export function clock(ms: number) {
  const seconds = Math.ceil(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

function persist() {
  try {
    if (state.phase === 'idle') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

function chime(notes: number[]) {
  try {
    const audio = new AudioContext()
    notes.forEach((frequency, index) => {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      const at = audio.currentTime + index * 0.18
      osc.type = 'sine'
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.exponentialRampToValueAtTime(0.18, at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.5)
      osc.connect(gain).connect(audio.destination)
      osc.start(at)
      osc.stop(at + 0.55)
    })
    window.setTimeout(() => void audio.close(), 1500)
  } catch {
    /* audio blocked */
  }
}

function notify(title: string, body: string) {
  toastStore.push({ tone: 'focus', title, body }, 6500)
  if (settingsStore.get().focusSound) chime(title.startsWith('Focus') ? [659, 784, 988] : [988, 784])
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: '/icons/icon-192.png' })
    } catch {
      /* ignore */
    }
  }
}

function setZen(on: boolean) {
  if (settingsStore.get().focusZen) window.dispatchEvent(new CustomEvent('pg:command', { detail: on ? 'zen-on' : 'zen-off' }))
}

function emit() {
  snapshot = view()
  document.title = state.phase === 'idle' ? document.title.replace(/^\S+ (Focus|Break) · /, '') : `${snapshot.label} ${state.phase === 'focus' ? 'Focus' : 'Break'} · ${document.title.replace(/^\S+ (Focus|Break) · /, '')}`
  listeners.forEach((listener) => listener())
}

function tick() {
  if (state.phase === 'idle' || state.paused) return
  if (Date.now() < state.endsAt) return emit()
  if (state.phase === 'focus') {
    progressStore.focusDone(state.minutes)
    const rest = BREAKS[state.minutes] ?? 5
    const edits = Math.max(0, activityStore.get().today.keys - (state.startKeys ?? 0))
    const recap = (edits ? ` You made ${edits.toLocaleString()} edit${edits === 1 ? '' : 's'}.` : '') + (state.task ? ` Did you finish “${state.task}”? Check it off in the Focus menu.` : '')
    if (state.minutes === 5) notify('Focus: 5 minutes done!', `Starting was the hardest part, and you did it.${recap} +10 XP. Keep the momentum with a full session after a 1-minute break.`)
    else notify('Focus session complete!', `${state.minutes} minutes done.${recap} +${state.minutes * 2} XP. Take a ${rest}-minute break.`)
    setZen(false)
    state = { ...state, phase: 'break', endsAt: Date.now() + rest * 60_000, paused: false, review: state.task }
  } else {
    notify('Break is over', draft ? `Ready for another round on “${draft}”? Start a focus session from the status bar.` : 'Ready for another round? Start a focus session from the status bar.')
    if (state.review) saveDraft(state.review)
    state = { ...state, phase: 'idle', endsAt: 0, paused: false, task: undefined, review: undefined }
    stopTimer()
  }
  persist()
  emit()
}

function startTimer() {
  window.clearInterval(timer)
  timer = window.setInterval(tick, 1000)
}

function stopTimer() {
  window.clearInterval(timer)
  timer = 0
}

if (state.phase !== 'idle') {
  if (!state.paused) startTimer()
  window.setTimeout(tick)
}

export const focusStore = {
  get: () => snapshot,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  start(length?: number) {
    const minutes = length ?? settingsStore.get().focusMinutes
    const task = draft.trim() || undefined
    state = { phase: 'focus', endsAt: Date.now() + minutes * 60_000, left: 0, paused: false, minutes, startKeys: activityStore.get().today.keys, task }
    if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission().catch(() => {})
    setZen(true)
    toastStore.push({ tone: 'focus', title: task ? `Focus for ${minutes} minutes: ${task}` : `Focus for ${minutes} minutes`, body: minutes === 5 ? 'Just 5 minutes. You can stop after that, but you probably won\'t want to.' : 'Notifications and the tab title will tell you when time is up.' })
    persist()
    startTimer()
    emit()
  },
  toggle() {
    if (state.phase === 'idle') return focusStore.start()
    state = state.paused ? { ...state, paused: false, endsAt: Date.now() + state.left } : { ...state, paused: true, left: remaining() }
    if (state.paused) stopTimer()
    else startTimer()
    persist()
    emit()
  },
  setDraft(text: string) {
    saveDraft(text)
    if (state.phase === 'focus') state = { ...state, task: draft.trim() || undefined }
    persist()
    emit()
  },
  /** Answer the "did you finish it?" question after a session. */
  review(done: boolean) {
    const task = state.review
    if (!task) return
    if (done) {
      progressStore.taskDone(task)
      saveDraft('')
    } else saveDraft(task)
    state = { ...state, review: undefined }
    persist()
    emit()
  },
  stop() {
    if (state.phase === 'focus') setZen(false)
    state = { phase: 'idle', endsAt: 0, left: 0, paused: false, minutes: settingsStore.get().focusMinutes }
    stopTimer()
    persist()
    emit()
  },
}

settingsStore.subscribe(() => {
  if (state.phase === 'idle' && snapshot.total !== settingsStore.get().focusMinutes * 60_000) emit()
})
