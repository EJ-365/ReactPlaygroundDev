import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Coffee, Headphones, Pause, Play, Rocket, Square, Timer } from 'lucide-react'
import { focusStore } from '../lib/focus'
import { progressStore } from '../lib/progress'
import { settingsStore, type Settings } from '../lib/settings'
import { ambient } from '../lib/ambient'

const AMBIENT: [Settings['ambient'], string][] = [
  ['off', 'Off'],
  ['rain', 'Rain'],
  ['brown', 'Brown'],
  ['white', 'White'],
]

export function FocusButton() {
  const focus = useSyncExternalStore(focusStore.subscribe, focusStore.get)
  const progress = useSyncExternalStore(progressStore.subscribe, progressStore.get)
  const settings = useSyncExternalStore(settingsStore.subscribe, settingsStore.get)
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
  const running = focus.phase !== 'idle'
  const ratio = running ? 1 - focus.left / focus.total : 0
  const ring = 2 * Math.PI * 42
  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        data-testid="focus"
        title={running ? `${focus.phase === 'focus' ? 'Focus session' : 'Break'}: ${focus.label} left${focus.paused ? ' (paused)' : ''}. Click for controls (Ctrl+K F pauses)` : 'Start a focus session (Ctrl+K F)'}
        onClick={() => setOpen((value) => !value)}
        className={`flex items-center gap-1 rounded px-1 font-mono hover:bg-black/10 ${running && !focus.paused ? 'focus-live' : ''}`}
      >
        {focus.phase === 'break' ? <Coffee size={11} /> : <Timer size={11} />}
        {running ? `${focus.label}${focus.paused ? ' ⏸' : ''}` : <span className="font-sans">Focus</span>}
      </button>
      {open && (
        <div data-testid="focus-card" className="streak-card absolute bottom-7 left-0 z-50 w-64 rounded-xl border border-fg/10 bg-elevated p-4 text-[12px] text-fg shadow-2xl">
          <div className="flex items-center gap-4">
            <svg viewBox="0 0 100 100" className="h-20 w-20 shrink-0 -rotate-90" aria-hidden>
              <circle cx="50" cy="50" r="42" className="fill-none stroke-fg/10" strokeWidth="8" />
              <circle cx="50" cy="50" r="42" className={`fill-none ${focus.phase === 'break' ? 'stroke-emerald-400' : 'stroke-accent'}`} strokeWidth="8" strokeLinecap="round" strokeDasharray={ring} strokeDashoffset={ring * (1 - ratio)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
              <text x="50" y="50" className="rotate-90 fill-current font-mono text-[18px]" style={{ transformOrigin: '50px 50px' }} textAnchor="middle" dominantBaseline="central">{focus.label}</text>
            </svg>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{focus.phase === 'focus' ? (focus.paused ? 'Paused' : 'Focusing…') : focus.phase === 'break' ? 'Break time' : 'Beat procrastination'}</p>
              <p className="text-[11px] leading-snug text-muted">{focus.phase === 'idle' ? 'Pick a length and code with no distractions. Each session earns XP.' : focus.phase === 'focus' ? 'Stay on one task until the timer rings.' : 'Stand up, stretch, drink water.'}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" data-testid="focus-toggle" onClick={() => focusStore.toggle()} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-2 py-1.5 font-medium text-accent-fg hover:brightness-110">
              {running && !focus.paused ? <Pause size={13} /> : <Play size={13} />}
              {focus.phase === 'idle' ? 'Start' : focus.paused ? 'Resume' : 'Pause'}
            </button>
            {running && (
              <button type="button" data-testid="focus-stop" onClick={() => focusStore.stop()} className="flex items-center gap-1.5 rounded-lg bg-fg/10 px-3 py-1.5 hover:bg-fg/15">
                <Square size={12} /> Stop
              </button>
            )}
          </div>
          {focus.phase === 'idle' && (
            <button type="button" data-testid="focus-five" onClick={() => focusStore.start(5)} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-fg/20 px-2 py-1 text-[11px] text-muted hover:border-accent hover:text-fg">
              <Rocket size={12} /> Not feeling it? Just 5 minutes
            </button>
          )}
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-muted">Length</span>
            <div className="flex rounded-lg bg-fg/[0.06] p-0.5">
              {([15, 25, 50] as const).map((minutes) => (
                <button key={minutes} type="button" disabled={running} onClick={() => settingsStore.update({ focusMinutes: minutes })} className={`rounded-md px-2 py-0.5 disabled:opacity-50 ${settings.focusMinutes === minutes ? 'bg-accent text-accent-fg' : 'hover:bg-fg/10'}`}>
                  {minutes}m
                </button>
              ))}
            </div>
          </div>
          <label className="mt-2 flex cursor-pointer items-center justify-between gap-2">
            <span className="text-muted">Zen Mode while focusing</span>
            <input type="checkbox" checked={settings.focusZen} onChange={(event) => settingsStore.update({ focusZen: event.target.checked })} className="accent-accent" />
          </label>
          <label className="mt-1 flex cursor-pointer items-center justify-between gap-2">
            <span className="text-muted">Chime when time is up</span>
            <input type="checkbox" checked={settings.focusSound} onChange={(event) => settingsStore.update({ focusSound: event.target.checked })} className="accent-accent" />
          </label>
          <div className="mt-3 border-t border-fg/10 pt-2" data-testid="ambient">
            <p className="mb-1.5 flex items-center gap-1 text-muted"><Headphones size={12} /> Focus sound</p>
            <div className="grid grid-cols-4 gap-1">
              {AMBIENT.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    settingsStore.update({ ambient: id })
                    if (id !== 'off' && focus.phase !== 'focus') ambient.preview()
                  }}
                  className={`rounded-md py-1 text-[11px] ${settings.ambient === id ? 'bg-accent text-white' : 'bg-fg/[0.06] hover:bg-fg/10'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {settings.ambient !== 'off' && (
              <label className="mt-2 flex items-center gap-2 text-[11px] text-muted">
                Volume
                <input type="range" min={0.05} max={1} step={0.05} value={settings.ambientVolume} onChange={(event) => settingsStore.update({ ambientVolume: Number(event.target.value) })} className="flex-1 accent-accent" aria-label="Focus sound volume" />
              </label>
            )}
            <p className="mt-1 text-[10px] text-muted">Plays while a focus session runs. Made in your browser, so it works offline.</p>
          </div>
          <p className="mt-3 border-t border-fg/10 pt-2 text-[11px] text-muted">
            Today: <b className="text-fg">{progress.focusToday}</b> session{progress.focusToday === 1 ? '' : 's'} · All time: <b className="text-fg">{progress.focusTotal}</b>
          </p>
        </div>
      )}
    </div>
  )
}
