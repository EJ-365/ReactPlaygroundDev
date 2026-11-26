import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Check, CircleDot, CircleX, Flame, Minus, Plus, SpellCheck, TriangleAlert } from 'lucide-react'
import { activityStore, formatDuration } from '../lib/activity'
import { DEFAULT_SETTINGS, settingsStore } from '../lib/settings'
import { spellStore } from '../lib/spellcheck'
import { statusStore } from '../lib/statusStore'
import { themeById } from '../lib/themes'
import { workspaceStore } from '../lib/workspace'

export function StatusBar({ onTheme, errors, warnings, onProblems, unsaved, onSave }: { onTheme: () => void; errors: number; warnings: number; onProblems: () => void; unsaved: number; onSave: () => void }) {
  const snap = useSyncExternalStore(statusStore.subscribe, statusStore.get)
  const settings = useSyncExternalStore(settingsStore.subscribe, settingsStore.get)
  const phase = snap.phase === 'waiting' ? 'Waiting for you to stop typing' : snap.phase === 'building' ? 'Building' : snap.phase === 'error' ? 'Needs attention' : snap.phase === 'ready' ? 'Ready' : 'Starting'
  const theme = themeById(settings.theme).label
  const spelling = useSyncExternalStore(spellStore.subscribe, spellStore.get)
  return (
    <footer className="flex h-6 shrink-0 items-center gap-3 bg-statusbar px-3 text-[11px] text-status-fg">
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
        title="Your coding streak and today's stats"
        onClick={() => setOpen((value) => !value)}
        className={`flex items-center gap-1 rounded px-1 hover:bg-black/10 ${lit ? '' : 'opacity-70'}`}
      >
        <Flame size={11} className={lit ? 'streak-flame' : ''} />
        {stats.streak > 0 ? `${stats.streak}-day streak` : 'Start a streak'}
      </button>
      {open && (
        <div data-testid="streak-card" className="streak-card absolute bottom-7 left-0 z-50 w-64 rounded-xl border border-fg/10 bg-elevated p-4 text-[12px] text-fg shadow-2xl">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-amber-400 to-rose-500 text-white shadow-lg shadow-rose-500/20">
              <Flame size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold">{stats.streak > 0 ? `${stats.streak} day${stats.streak === 1 ? '' : 's'} in a row` : 'No streak yet'}</p>
              <p className="text-[11px] text-muted">{lit ? 'You coded today. See you tomorrow!' : 'Type a little today to keep it going.'}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Stat label="Today" value={formatDuration(stats.today.ms)} />
            <Stat label="Edits today" value={stats.today.keys.toLocaleString()} />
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
          <p className="mt-2 text-[10px] text-muted">Counted only while you type, stored only in this browser.</p>
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-fg/[0.05] px-1 py-1.5">
      <p className="font-semibold">{value}</p>
      <p className="text-[10px] text-muted">{label}</p>
    </div>
  )
}
