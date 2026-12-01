import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Award, Check, GitBranch, Snowflake, Swords, Timer, CircleDot, CircleX, Flame, Lock, Minus, Plus, SpellCheck, Target, TriangleAlert } from 'lucide-react'
import { activityStore, formatDuration } from '../lib/activity'
import { ACHIEVEMENTS, progressStore } from '../lib/progress'
import { FocusButton } from './FocusButton'
import { todaysChallenge } from '../lib/challenges'
import { focusStore } from '../lib/focus'
import { DEFAULT_SETTINGS, settingsStore } from '../lib/settings'
import { spellStore } from '../lib/spellcheck'
import { statusStore } from '../lib/statusStore'
import { themeById } from '../lib/themes'
import { workspaceStore } from '../lib/workspace'

export function StatusBar({ onTheme, errors, warnings, onProblems, unsaved, onSave, changes, onBranch }: { onTheme: () => void; errors: number; warnings: number; onProblems: () => void; unsaved: number; onSave: () => void; changes: number; onBranch: () => void }) {
  const snap = useSyncExternalStore(statusStore.subscribe, statusStore.get)
  const settings = useSyncExternalStore(settingsStore.subscribe, settingsStore.get)
  const phase = snap.phase === 'waiting' ? 'Waiting for you to stop typing' : snap.phase === 'building' ? 'Building' : snap.phase === 'error' ? 'Needs attention' : snap.phase === 'ready' ? 'Ready' : 'Starting'
  const theme = themeById(settings.theme).label
  const spelling = useSyncExternalStore(spellStore.subscribe, spellStore.get)
  return (
    <footer className="flex h-6 shrink-0 items-center gap-3 bg-statusbar px-3 text-[11px] text-status-fg">
      <button type="button" data-testid="branch" onClick={onBranch} title={changes ? `main, ${changes} uncommitted change${changes === 1 ? '' : 's'}. Click to open Source Control` : 'main, nothing to commit. Click to open Source Control'} className="flex items-center gap-1 rounded px-1 hover:bg-black/10">
        <GitBranch size={12} /> main{changes ? '*' : ''}
      </button>
      <button type="button" onClick={onProblems} title="Show problems" className="flex items-center gap-1.5 rounded px-1 hover:bg-black/10">
        <CircleX size={12} /> {errors}
        <TriangleAlert size={12} /> {warnings}
      </button>
      <span className={`min-w-0 truncate ${snap.phase === 'error' ? 'font-medium text-rose-300' : ''}`}>{snap.notice || phase}</span>
      {unsaved > 0 ? (
        <button type="button" data-testid="unsaved" onClick={onSave} title="Save all (Ctrl+S)" className="flex items-center gap-1 rounded px-1 hover:bg-black/10">
          <CircleDot size={11} /> {unsaved} unsaved
        </button>
      ) : null}
      <button
        type="button"
        data-testid="autosave-toggle"
        title={settings.autoSave ? 'Auto Save is on. Click to turn it off.' : 'Auto Save is off. Click to turn it on.'}
        onClick={() => settingsStore.update({ autoSave: !settings.autoSave })}
        className="hidden items-center gap-1 rounded px-1 hover:bg-black/10 sm:flex"
      >
        {settings.autoSave && <Check size={11} />}
        Auto Save: {settings.autoSave ? 'On' : 'Off'}
      </button>
      <span className="hidden sm:inline">{workspaceStore.info().status}</span>
      <StreakButton />
      <FocusButton />
      {spelling.enabled && (
        <button
          type="button"
          data-testid="spelling"
          title={spelling.count ? `${spelling.count} spelling and grammar ${spelling.count === 1 ? 'note' : 'notes'} in this file. Click to go to the next one and see fixes (Ctrl+.)` : 'No spelling or grammar notes in this file'}
          onClick={() => spellStore.next()}
          className="hidden items-center gap-1 rounded px-1 hover:bg-black/10 sm:flex"
        >
          <SpellCheck size={12} /> {spelling.count || 'Spelling OK'}
        </button>
      )}
      <button type="button" className="ml-auto hidden rounded px-1 hover:bg-black/10 md:inline" title="Change color theme (Ctrl+K Ctrl+T)" onClick={onTheme}>{theme}</button>
      <span className="font-mono">Ln {snap.line}, Col {snap.column}</span>
      <span className="hidden font-mono sm:inline">{snap.language}</span>
      <span className="hidden md:inline">UTF-8</span>
      <button type="button" className="hidden md:inline hover:opacity-80" title="Toggle word wrap" onClick={() => settingsStore.update({ wordWrap: settings.wordWrap === 'on' ? 'off' : 'on' })}>
        {settings.wordWrap === 'on' ? 'Wrap' : 'No wrap'}
      </button>
      <span className="hidden md:inline">Spaces: {settings.tabSize}</span>
      <span className="hidden items-center sm:flex" data-testid="font-size">
        <button type="button" title="Decrease editor font size (Ctrl+-)" aria-label="Decrease editor font size" onClick={() => settingsStore.update({ fontSize: settings.fontSize - 1 })} className="rounded p-0.5 hover:bg-black/10">
          <Minus size={11} />
        </button>
        <button type="button" title="Reset editor font size (Ctrl+0)" onClick={() => settingsStore.update({ fontSize: DEFAULT_SETTINGS.fontSize })} className="rounded px-1 font-mono hover:bg-black/10">
          {settings.fontSize}px
        </button>
        <button type="button" title="Increase editor font size (Ctrl+=)" aria-label="Increase editor font size" onClick={() => settingsStore.update({ fontSize: settings.fontSize + 1 })} className="rounded p-0.5 hover:bg-black/10">
          <Plus size={11} />
        </button>
      </span>
    </footer>
  )
}

function StreakButton() {
  const stats = useSyncExternalStore(activityStore.subscribe, activityStore.get)
  const progress = useSyncExternalStore(progressStore.subscribe, progressStore.get)
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (event: PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])
  const peak = Math.max(...stats.week.map((day) => day.ms), 60_000)
  const lit = stats.today.keys > 0
  return (
    <div ref={boxRef} className="relative hidden sm:block">
      <button
        type="button"
        data-testid="streak"
        title={`Your coding streak, level, daily goal and achievements. Level ${progress.level} ${progress.title}, ${progress.xp.toLocaleString()} XP`}
        onClick={() => setOpen((value) => !value)}
        className={`flex items-center gap-1 rounded px-1 hover:bg-black/10 ${lit ? '' : 'opacity-70'}`}
      >
        <Flame size={11} className={lit ? 'streak-flame' : ''} />
        {stats.streak > 0 ? `${stats.streak}-day streak` : 'Start a streak'}
        <span className="ml-0.5 rounded bg-black/15 px-1 text-[10px] font-semibold">Lv {progress.level}</span>
        {progress.goalDone && <Target size={10} aria-label="Daily goal reached" />}
      </button>
      {open && (
        <div data-testid="streak-card" className="streak-card absolute bottom-7 left-0 z-50 max-h-[75vh] w-72 overflow-auto rounded-xl border border-fg/10 bg-elevated p-4 text-[12px] text-fg shadow-2xl">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 text-white shadow-lg shadow-rose-500/20">
              <Flame size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold">{stats.streak > 0 ? `${stats.streak} day${stats.streak === 1 ? '' : 's'} in a row` : 'No streak yet'}</p>
              <p className="text-[11px] text-muted">{lit ? 'You coded today. See you tomorrow!' : 'Type a little today to keep it going.'}</p>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2 rounded-lg bg-sky-500/10 px-2 py-1.5 text-[11px]" data-testid="freezes" title="A streak freeze covers a day you miss so your streak doesn't reset. You earn one for every 7 days in a row (you can hold 2).">
            <span className="flex gap-0.5">
              {[0, 1].map((index) => (
                <Snowflake key={index} size={13} className={index < stats.freezes ? 'text-sky-400' : 'text-fg/20'} />
              ))}
            </span>
            <span className="text-muted">{stats.freezes ? `${stats.freezes} streak freeze${stats.freezes === 1 ? '' : 's'} ready. A missed day won't reset your streak.` : 'Code 7 days in a row to earn a streak freeze.'}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center" data-testid="stats">
            <Stat label="Today" value={formatDuration(stats.today.ms)} />
            <Stat label="Edits today" value={stats.today.keys.toLocaleString()} />
            <Stat label="Typing speed" value={stats.wpm ? `${stats.wpm} WPM` : '—'} hint={stats.bestWpm ? `Best: ${stats.bestWpm} WPM` : 'Type for a minute to measure'} />
            <Stat label="Best streak" value={`${stats.best} d`} />
          </div>
          <div className="mt-3 flex h-14 items-end gap-1.5" aria-label="Time coded in the last 7 days">
            {stats.week.map((day, index) => (
              <div key={day.key} className="flex flex-1 flex-col items-center gap-1" title={`${day.key}: ${formatDuration(day.ms)}`}>
                <span className={`w-full rounded-sm ${index === 6 ? 'bg-accent' : 'bg-fg/25'}`} style={{ height: `${Math.max(3, Math.round((day.ms / peak) * 40))}px` }} />
                <span className="text-[9px] text-muted">{day.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3" data-testid="heatmap">
            <div className="mb-1 flex items-baseline justify-between text-[10px] text-muted">
              <span>Last 12 weeks</span>
              <span>{stats.active} active day{stats.active === 1 ? '' : 's'}</span>
            </div>
            <div className="grid grid-flow-col grid-rows-7 gap-[3px]" aria-label="Time coded in the last 12 weeks">
              {stats.heat.map((day) => (
                <span key={day.key} title={day.frozen ? `${day.key}: streak freeze used` : `${day.key}: ${formatDuration(day.ms)}`} className={`heat-cell aspect-square rounded-[2px] ${day.frozen && !day.ms ? 'bg-sky-400/60' : heatTone(day.ms)}`} />
              ))}
            </div>
            <div className="mt-1 flex items-center justify-end gap-[3px] text-[9px] text-muted">
              Less {[0, 1, 600_000, 1_800_000, 3_600_000].map((ms) => <span key={ms} className={`h-2 w-2 rounded-[2px] ${heatTone(ms)}`} />)} More
            </div>
          </div>
          <Challenge done={progress.challengeDone} count={progress.challengeCount} />
          <div className="mt-4 border-t border-fg/10 pt-3" data-testid="level">
            <div className="flex items-baseline justify-between">
              <p className="font-semibold">Level {progress.level} · {progress.title}</p>
              <p className="text-[11px] text-muted">{progress.xp.toLocaleString()} / {progress.next.toLocaleString()} XP</p>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-fg/10">
              <div className="xp-bar h-full rounded-full" style={{ width: `${Math.round(((progress.xp - progress.floor) / (progress.next - progress.floor)) * 100)}%` }} />
            </div>
            <p className="mt-1 text-[10px] text-muted">Earn XP by typing, fixing build errors (+10), finishing focus sessions, daily challenges (+75) and reaching your daily goal (+100).</p>
          </div>
          <div className="mt-3 flex items-center gap-3" data-testid="goal">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${progress.goalDone ? 'bg-emerald-500 text-white' : 'bg-fg/10'}`} style={progress.goalDone ? undefined : { background: `conic-gradient(rgb(var(--c-accent)) ${progress.goalProgress * 360}deg, rgb(var(--c-fg) / 0.1) 0)` }}>
              <span className={`grid h-7 w-7 place-items-center rounded-full ${progress.goalDone ? '' : 'bg-elevated'}`}><Target size={14} /></span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{progress.goalDone ? 'Daily goal reached!' : `Daily goal: ${progress.goalMinutes} min`}</p>
              <p className="text-[11px] text-muted">{progress.goalDone ? 'Nice work. Come back tomorrow to keep the streak.' : `${Math.round(progress.goalProgress * 100)}% done. Change it in Settings → Focus.`}</p>
            </div>
          </div>
          <div className="mt-3 border-t border-fg/10 pt-3">
            <p className="mb-2 flex items-center gap-1 font-semibold"><Award size={13} /> Achievements <span className="font-normal text-muted">{progress.unlocked.length}/{ACHIEVEMENTS.length}</span></p>
            <div className="grid grid-cols-4 gap-1.5" data-testid="achievements">
              {ACHIEVEMENTS.map((item) => {
                const got = progress.unlocked.includes(item.id)
                return (
                  <span key={item.id} title={`${item.title}: ${item.detail}${got ? '' : ' (locked)'}`} className={`flex aspect-square flex-col items-center justify-center gap-0.5 rounded-lg p-1 text-center text-[9px] leading-tight ${got ? 'badge-got text-white' : 'bg-fg/[0.05] text-muted/70'}`}>
                    {got ? <Award size={14} /> : <Lock size={12} />}
                    <span className="line-clamp-2">{item.title}</span>
                  </span>
                )
              })}
            </div>
          </div>
          <p className="mt-2 text-[10px] text-muted">Counted only while you type, stored only in this browser.</p>
        </div>
      )}
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg bg-fg/[0.05] px-1 py-1.5" title={hint}>
      <p className="font-semibold">{value}</p>
      <p className="text-[10px] text-muted">{label}</p>
    </div>
  )
}

function heatTone(ms: number) {
  if (ms <= 0) return 'bg-fg/[0.07]'
  if (ms < 600_000) return 'bg-emerald-500/35'
  if (ms < 1_800_000) return 'bg-emerald-500/60'
  if (ms < 3_600_000) return 'bg-emerald-500/80'
  return 'bg-emerald-400'
}

function Challenge({ done, count }: { done: boolean; count: number }) {
  const challenge = todaysChallenge()
  const tone = challenge.level === 'Easy' ? 'bg-emerald-500/20 text-emerald-400' : challenge.level === 'Medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'
  return (
    <div className={`challenge-card mt-3 rounded-lg border p-2.5 ${done ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-fg/10 bg-fg/[0.04]'}`} data-testid="challenge">
      <div className="flex items-center gap-1.5">
        <Swords size={13} className="text-accent" />
        <p className="flex-1 font-semibold">Daily challenge</p>
        <span className={`rounded px-1.5 py-px text-[9px] font-semibold ${tone}`}>{challenge.level}</span>
      </div>
      <p className="mt-1.5 font-medium">{challenge.title}</p>
      <p className="mt-0.5 text-[11px] text-muted">{challenge.detail}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[10px] text-muted">{count} done so far</span>
        {done ? (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400"><Check size={12} /> Done for today</span>
        ) : (
          <span className="flex gap-1.5">
          <button type="button" data-testid="challenge-focus" title="Start a focus session for this challenge" onClick={() => focusStore.get().phase === 'idle' && focusStore.start()} className="flex items-center gap-1 rounded-md bg-fg/10 px-2 py-1 text-[11px] hover:bg-fg/15">
            <Timer size={11} /> Focus
          </button>
          <button type="button" onClick={() => progressStore.completeChallenge()} className="rounded-md bg-accent px-2 py-1 text-[11px] font-semibold text-white hover:brightness-110">
            I did it · +75 XP
          </button>
          </span>
        )}
      </div>
    </div>
  )
}
