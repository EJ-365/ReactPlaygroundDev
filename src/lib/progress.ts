import { todaysChallenge } from './challenges'
import { activityStore, dayKey } from './activity'
import { settingsStore } from './settings'
import { statusStore } from './statusStore'
import { toastStore } from './toast'

type Task = { day: string; text: string; at: number }
type Saved = { xp: number; unlocked: string[]; goalDays: string[]; focus: Record<string, number>; fixes: number; welcomed: string; challenges: string[]; tasks: Task[]; commits: number }
type Stats = Saved & { streak: number; todayMs: number; hour: number; level: number }

const KEY = 'react-playground.progress'

export const ACHIEVEMENTS: { id: string; title: string; detail: string; test: (stats: Stats) => boolean }[] = [
  { id: 'hello', title: 'Hello, World', detail: 'Make your first edit', test: (s) => s.xp > 0 },
  { id: 'squash', title: 'Bug Squasher', detail: 'Fix your first build error', test: (s) => s.fixes >= 1 },
  { id: 'exterminator', title: 'Exterminator', detail: 'Fix 25 build errors', test: (s) => s.fixes >= 25 },
  { id: 'deep', title: 'Deep Work', detail: 'Finish a focus session', test: (s) => total(s.focus) >= 1 },
  { id: 'monk', title: 'Focus Monk', detail: 'Finish 10 focus sessions', test: (s) => total(s.focus) >= 10 },
  { id: 'quad', title: 'Four in a Row', detail: 'Finish 4 focus sessions in one day', test: (s) => (s.focus[dayKey()] ?? 0) >= 4 },
  { id: 'goal', title: 'Goal Getter', detail: 'Reach your daily goal', test: (s) => s.goalDays.length >= 1 },
  { id: 'steady', title: 'Steady Hands', detail: 'Reach your daily goal on 5 days', test: (s) => s.goalDays.length >= 5 },
  { id: 'fire', title: 'On Fire', detail: 'Code 3 days in a row', test: (s) => s.streak >= 3 },
  { id: 'week', title: 'Unstoppable', detail: 'Code 7 days in a row', test: (s) => s.streak >= 7 },
  { id: 'month', title: 'Habit Formed', detail: 'Code 30 days in a row', test: (s) => s.streak >= 30 },
  { id: 'marathon', title: 'Marathon', detail: 'Type for 60 minutes in one day', test: (s) => s.todayMs >= 3_600_000 },
  { id: 'owl', title: 'Night Owl', detail: 'Code between midnight and 4 AM', test: (s) => s.xp > 0 && s.hour < 4 },
  { id: 'bird', title: 'Early Bird', detail: 'Code between 5 and 8 AM', test: (s) => s.xp > 0 && s.hour >= 5 && s.hour < 8 },
  { id: 'challenger', title: 'Challenger', detail: 'Finish a daily challenge', test: (s) => s.challenges.length >= 1 },
  { id: 'grinder', title: 'Daily Grinder', detail: 'Finish 7 daily challenges', test: (s) => s.challenges.length >= 7 },
  { id: 'ship', title: 'Ship It', detail: 'Make your first commit', test: (s) => s.commits >= 1 },
  { id: 'committer', title: 'Committed', detail: 'Make 25 commits', test: (s) => s.commits >= 25 },
  { id: 'finisher', title: 'Finisher', detail: 'Check off 10 focus tasks', test: (s) => s.tasks.length >= 10 },
  { id: 'lv5', title: 'Rising Star', detail: 'Reach level 5', test: (s) => s.level >= 5 },
  { id: 'lv10', title: 'Legend', detail: 'Reach level 10', test: (s) => s.level >= 10 },
]

const TITLES = ['Newcomer', 'Tinkerer', 'Builder', 'Crafter', 'Hacker', 'Engineer', 'Architect', 'Wizard', 'Sage', 'Legend']

function total(record: Record<string, number>) {
  return Object.values(record).reduce((sum, value) => sum + value, 0)
}

export const xpForLevel = (level: number) => 50 * level * (level - 1)

export function levelOf(xp: number) {
  let level = 1
  while (xpForLevel(level + 1) <= xp) level += 1
  return level
}

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<Saved> | null
    if (raw && typeof raw === 'object') {
      return {
        xp: Math.max(0, Number(raw.xp) || 0),
        unlocked: Array.isArray(raw.unlocked) ? raw.unlocked.filter((id) => typeof id === 'string') : [],
        goalDays: Array.isArray(raw.goalDays) ? raw.goalDays.filter((id) => typeof id === 'string').slice(-400) : [],
        focus: raw.focus && typeof raw.focus === 'object' ? raw.focus : {},
        fixes: Math.max(0, Number(raw.fixes) || 0),
        welcomed: typeof raw.welcomed === 'string' ? raw.welcomed : '',
        challenges: Array.isArray(raw.challenges) ? raw.challenges.filter((id) => typeof id === 'string').slice(-400) : [],
        tasks: Array.isArray(raw.tasks) ? raw.tasks.filter((task) => task && typeof task.text === 'string' && typeof task.day === 'string').slice(-300) : [],
        commits: Math.max(0, Number(raw.commits) || 0),
      }
    }
  } catch {
    /* ignore corrupt data */
  }
  return { xp: 0, unlocked: [], goalDays: [], focus: {}, fixes: 0, welcomed: '', challenges: [], tasks: [], commits: 0 }
}

let data = load()
let pendingXp = 0
let saveTimer = 0
const listeners = new Set<() => void>()

function summarize() {
  const level = levelOf(data.xp)
  const goalMs = settingsStore.get().dailyGoal * 60_000
  const todayMs = activityStore.get().today.ms
  return {
    xp: data.xp,
    level,
    title: TITLES[Math.min(level - 1, TITLES.length - 1)],
    floor: xpForLevel(level),
    next: xpForLevel(level + 1),
    unlocked: data.unlocked,
    focusToday: data.focus[dayKey()] ?? 0,
    focusTotal: total(data.focus),
    fixes: data.fixes,
    goalMinutes: settingsStore.get().dailyGoal,
    goalProgress: Math.min(1, todayMs / goalMs),
    goalDone: data.goalDays.includes(dayKey()),
    challengeDone: data.challenges.includes(dayKey()),
    challengeCount: data.challenges.length,
    tasksToday: data.tasks.filter((task) => task.day === dayKey()),
    tasksTotal: data.tasks.length,
  }
}

let snapshot = summarize()

let dirty = false

function write() {
  window.clearTimeout(saveTimer)
  if (!dirty) return
  dirty = false
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* storage full or blocked */
  }
}

function save() {
  dirty = true
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(write, 1500)
}

if (typeof window !== 'undefined') window.addEventListener('pagehide', write)

function refresh() {
  const before = snapshot
  const activity = activityStore.get()
  const goalMs = settingsStore.get().dailyGoal * 60_000
  if (activity.today.ms >= goalMs && !data.goalDays.includes(dayKey())) {
    data.goalDays = [...data.goalDays, dayKey()]
    data.xp += 100
    toastStore.push({ tone: 'xp', title: 'Daily goal reached!', body: `${settingsStore.get().dailyGoal} minutes of coding today. +100 XP` })
  }
  const stats: Stats = { ...data, streak: activity.streak, todayMs: activity.today.ms, hour: new Date().getHours(), level: levelOf(data.xp) }
  for (const achievement of ACHIEVEMENTS) {
    if (data.unlocked.includes(achievement.id) || !achievement.test(stats)) continue
    data.unlocked = [...data.unlocked, achievement.id]
    toastStore.push({ tone: 'achievement', title: `Achievement unlocked: ${achievement.title}`, body: achievement.detail }, 5200)
  }
  snapshot = summarize()
  if (snapshot.level > before.level) toastStore.push({ tone: 'xp', title: `Level ${snapshot.level}: ${snapshot.title}`, body: `You have ${snapshot.xp.toLocaleString()} XP. Next level at ${snapshot.next.toLocaleString()}.` }, 5200)
  save()
  if (
    snapshot.xp !== before.xp ||
    snapshot.unlocked !== before.unlocked ||
    snapshot.focusToday !== before.focusToday ||
    snapshot.goalDone !== before.goalDone ||
    snapshot.challengeDone !== before.challengeDone ||
    snapshot.tasksTotal !== before.tasksTotal ||
    snapshot.goalMinutes !== before.goalMinutes ||
    Math.round(snapshot.goalProgress * 100) !== Math.round(before.goalProgress * 100)
  ) {
    listeners.forEach((listener) => listener())
  }
}

let flushTimer = 0

export const progressStore = {
  get: () => snapshot,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  edit(count = 1) {
    pendingXp += count
    if (flushTimer) return
    flushTimer = window.setTimeout(() => {
      flushTimer = 0
      data.xp += Math.min(pendingXp, 30)
      pendingXp = 0
      refresh()
    }, 800)
  },
  focusDone(minutes: number) {
    const key = dayKey()
    data.focus = { ...data.focus, [key]: (data.focus[key] ?? 0) + 1 }
    data.xp += minutes * 2
    refresh()
  },
  committed() {
    data.commits += 1
    data.xp += 5
    refresh()
  },
  taskDone(text: string) {
    data.tasks = [...data.tasks, { day: dayKey(), text, at: Date.now() }].slice(-300)
    data.xp += 20
    toastStore.push({ tone: 'xp', title: 'Task done! +20 XP', body: `“${text}” is checked off. That's ${snapshot.tasksToday.length + 1} today.` })
    refresh()
  },
  completeChallenge() {
    const key = dayKey()
    if (data.challenges.includes(key)) return
    data.challenges = [...data.challenges, key]
    data.xp += 75
    toastStore.push({ tone: 'xp', title: 'Challenge complete! +75 XP', body: 'A new challenge is waiting tomorrow.' })
    refresh()
  },
  welcome() {
    const today = dayKey()
    if (data.welcomed === today) return
    const first = !data.welcomed
    data.welcomed = today
    save()
    const activity = activityStore.get()
    const goal = settingsStore.get().dailyGoal
    if (first) return
    toastStore.push(
      {
        tone: 'info',
        title: activity.streak > 0 ? `Welcome back! ${activity.streak}-day streak` : 'Welcome back!',
        body: `Level ${snapshot.level} ${snapshot.title}. Code ${goal} minutes today to reach your goal, or start a focus session from the status bar. Today's challenge: ${todaysChallenge().title}.`,
      },
      6500,
    )
  },
}

let hadError = false
statusStore.subscribe(() => {
  const phase = statusStore.get().phase
  if (phase === 'error') hadError = true
  else if (phase === 'ready' && hadError) {
    hadError = false
    data.fixes += 1
    data.xp += 10
    refresh()
  }
})

let lastGoal = settingsStore.get().dailyGoal
settingsStore.subscribe(() => {
  if (settingsStore.get().dailyGoal === lastGoal) return
  lastGoal = settingsStore.get().dailyGoal
  refresh()
})
