import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Copy, Eraser, FileCode, MessageSquareText, Play, Search, Square, X, Zap } from 'lucide-react'
import { AUTO_LIMIT_MS, jsRunStore, type JsAsk, type JsLine, type JsStatus } from '../lib/jsRun'
import { statusStore } from '../lib/statusStore'
import { settingsStore } from '../lib/settings'

type Props = {
  onRun: () => void
  onReveal: (path: string, line: number) => void
  onClose?: () => void
}

const RENDER_LIMIT = 1500

const STATUS: Record<JsStatus, { label: string; tone: string }> = {
  idle: { label: 'Ready', tone: 'text-muted' },
  running: { label: 'Running', tone: 'text-sky-400' },
  asking: { label: 'Waiting for you', tone: 'text-amber-400' },
  done: { label: 'Done', tone: 'text-emerald-400' },
  error: { label: 'Error', tone: 'text-red-400' },
  stopped: { label: 'Stopped', tone: 'text-amber-400' },
  timeout: { label: 'Stopped (time limit)', tone: 'text-amber-400' },
}

export function formatMs(ms: number) {
  if (ms < 1) return '<1 ms'
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${(ms / 1000).toFixed(ms < 10000 ? 2 : 1)} s`
}

export function JsOutput({ onRun, onReveal, onClose }: Props) {
  const run = useSyncExternalStore(jsRunStore.subscribe, jsRunStore.get)
  const auto = useSyncExternalStore(jsRunStore.subscribe, jsRunStore.autoRun)
  const inline = useSyncExternalStore(settingsStore.subscribe, () => settingsStore.get().inlineResults)
  const [filter, setFilter] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const list = useRef<HTMLDivElement>(null)
  const stick = useRef(true)

  useEffect(() => {
    if (run.status !== 'running') return
    const timer = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(timer)
  }, [run.status])

  useEffect(() => {
    const el = list.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [run.version])

  const query = filter.trim().toLowerCase()
  const matched = query ? run.lines.filter((line) => line.text.toLowerCase().includes(query)) : run.lines
  const hidden = Math.max(0, matched.length - RENDER_LIMIT) + (query ? 0 : run.dropped)
  const shown = matched.length > RENDER_LIMIT ? matched.slice(-RENDER_LIMIT) : matched
  const busy = run.status === 'running' || run.status === 'asking'
  const status = STATUS[run.status]
  const time = run.status === 'running' ? formatMs(now - run.startedAt) : run.status === 'idle' ? '' : formatMs(run.ms)
  const copy = async () => {
    await navigator.clipboard.writeText(run.lines.map((line) => (line.count > 1 ? `${line.text} (×${line.count})` : line.text)).join('\n'))
    statusStore.flash('Output copied')
  }

  return (
    <section className="relative flex min-h-0 min-w-0 flex-1 flex-col" data-testid="js-output">
      <header className="flex h-9 shrink-0 items-center gap-1.5 border-b border-fg/10 px-2">
        {busy ? (
          <button type="button" onClick={() => jsRunStore.stop()} title="Stop" data-testid="js-stop" className="flex items-center gap-1 rounded-md bg-red-500/15 px-2 py-1 text-[11px] font-medium text-red-400 hover:bg-red-500/25">
            <Square size={12} fill="currentColor" /> Stop
          </button>
        ) : (
          <button type="button" onClick={onRun} title="Run with no time limit (Ctrl+Enter)" data-testid="js-run" className="flex items-center gap-1 rounded-md bg-accent px-2 py-1 text-[11px] font-medium text-accent-fg hover:opacity-90">
            <Play size={12} fill="currentColor" /> Run
          </button>
        )}
        {run.entry && (
          <span className="flex shrink-0 items-center gap-1 rounded-md bg-fg/[0.06] px-1.5 py-0.5 font-mono text-[11px] text-fg/85" title={`Last run: ${run.entry}. Run starts the file you have open.`} data-testid="js-entry">
            <FileCode size={12} className="text-amber-400" />
            {run.entry}
          </span>
        )}
        <span className={`flex min-w-0 items-center gap-1.5 truncate text-[11px] ${status.tone}`} data-testid="js-status" aria-live="polite">
          {busy && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
          {status.label}
          {time && <span className="text-muted">· {time}</span>}
          {run.lines.length > 0 && <span className="text-muted">· {run.lines.reduce((sum, line) => sum + line.count, 0) + run.dropped} lines</span>}
        </span>
        <div className="ml-auto flex items-center gap-0.5">
          <label className="mr-1 flex h-6 items-center gap-1 rounded-md bg-fg/5 px-1.5 text-muted focus-within:ring-1 focus-within:ring-accent">
            <Search size={12} />
            <input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Filter" aria-label="Filter output" className="w-20 bg-transparent text-[11px] text-fg outline-none placeholder:text-muted" />
          </label>
          <button
            type="button"
            onClick={() => jsRunStore.setAutoRun(!auto)}
            aria-pressed={auto}
            title={auto ? `Auto-run is on: runs when you stop typing (stops after ${AUTO_LIMIT_MS / 1000} s)` : 'Auto-run is off: press Run or Ctrl+Enter'}
            data-testid="js-autorun"
            className={`rounded-md p-1.5 ${auto ? 'text-amber-400 hover:bg-fg/10' : 'text-muted hover:bg-fg/10 hover:text-fg'}`}
          >
            <Zap size={14} fill={auto ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => settingsStore.update({ inlineResults: !inline })}
            aria-pressed={inline}
            title={inline ? 'Inline results are on: values also show at the end of each line in the editor' : 'Inline results are off: show values at the end of each line in the editor too'}
            data-testid="js-inline"
            className={`rounded-md p-1.5 ${inline ? 'bg-fg/10 text-accent' : 'text-muted hover:bg-fg/10 hover:text-fg'}`}
          >
            <MessageSquareText size={14} />
          </button>
          <button type="button" onClick={() => void copy()} title="Copy output" className="rounded-md p-1.5 text-muted hover:bg-fg/10 hover:text-fg">
            <Copy size={14} />
          </button>
          <button type="button" onClick={() => jsRunStore.clear()} title="Clear output" className="rounded-md p-1.5 text-muted hover:bg-fg/10 hover:text-fg">
            <Eraser size={14} />
          </button>
          {onClose && (
            <button type="button" onClick={onClose} title="Hide output" className="rounded-md p-1.5 text-muted hover:bg-fg/10 hover:text-fg">
              <X size={14} />
            </button>
          )}
        </div>
      </header>
      <div
        ref={list}
        onScroll={(event) => {
          const el = event.currentTarget
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
        }}
        className="min-h-0 flex-1 overflow-auto py-1 font-mono leading-5"
        data-testid="js-lines"
      >
        {hidden > 0 && <div className="px-3 py-1 text-[11px] italic text-muted">{hidden.toLocaleString()} earlier lines hidden</div>}
        {shown.map((line) => (
          <Row key={line.id} line={line} entry={run.entry} onReveal={onReveal} />
        ))}
        {!run.lines.length && run.status !== 'running' && (
          <div className="px-4 py-6 text-center font-sans text-xs leading-5 text-muted">
            {run.status === 'idle' ? 'Press Run or Ctrl+Enter to run the file you have open.' : 'No output. Use console.log() to print values.'}
            <br />
            Plain JavaScript runs here in a background worker, with no web page.
          </div>
        )}
      </div>
      {run.ask && <AskDialog ask={run.ask} focus={!run.auto} />}
    </section>
  )
}

function Row({ line, entry, onReveal }: { line: JsLine; entry: string; onReveal: (path: string, line: number) => void }) {
  const tone = line.stream === 'err' ? 'bg-red-500/[0.06] text-red-400' : line.stream === 'info' ? 'italic text-muted' : 'text-fg'
  return (
    <div className={`group flex items-start gap-2 border-b border-fg/[0.04] px-3 py-0.5 ${tone}`} data-testid="js-line">
      {line.count > 1 && <span className="mt-0.5 shrink-0 rounded-full bg-fg/10 px-1.5 text-[10px] leading-4 text-muted">{line.count}</span>}
      <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">{line.text}</span>
      {line.file && line.line ? (
        <button type="button" onClick={() => onReveal(line.file!, line.line!)} title={`Go to ${line.file}:${line.line}`} className="shrink-0 text-[11px] text-muted opacity-70 hover:text-accent hover:underline group-hover:opacity-100">
          {line.file === entry ? `line ${line.line}` : `${line.file}:${line.line}`}
        </button>
      ) : null}
    </div>
  )
}

function AskDialog({ ask, focus }: { ask: JsAsk; focus: boolean }) {
  const [value, setValue] = useState(ask.def)
  const input = useRef<HTMLInputElement>(null)
  const ok = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    setValue(ask.def)
    if (!focus) return
    if (ask.kind === 'prompt') input.current?.select()
    else ok.current?.focus()
  }, [ask, focus])
  const accept = () => jsRunStore.answer(ask.kind === 'prompt' ? value : ask.kind === 'confirm' ? true : null)
  const cancel = () => jsRunStore.answer(ask.kind === 'prompt' ? null : ask.kind === 'confirm' ? false : null)
  return (
    <div className="absolute inset-0 z-20 flex items-start justify-center bg-black/30 p-4 pt-12 backdrop-blur-[1px]" data-testid="js-dialog">
      <form
        role="dialog"
        aria-label={ask.kind}
        onSubmit={(event) => {
          event.preventDefault()
          accept()
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            cancel()
          }
        }}
        className="w-full max-w-sm rounded-xl border border-fg/15 bg-elevated p-4 shadow-2xl"
      >
        <div className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted">{ask.kind}()</div>
        <p className="mb-3 max-h-48 overflow-auto whitespace-pre-wrap break-words text-sm text-fg">{ask.message || (ask.kind === 'prompt' ? 'Enter a value' : '')}</p>
        {ask.kind === 'prompt' && (
          <input ref={input} value={value} onChange={(event) => setValue(event.target.value)} data-testid="js-dialog-input" className="mb-3 w-full rounded-md border border-fg/15 bg-app px-2 py-1.5 text-sm text-fg outline-none focus:border-accent" />
        )}
        <div className="flex justify-end gap-2">
          {ask.kind !== 'alert' && (
            <button type="button" onClick={cancel} className="rounded-md px-3 py-1.5 text-xs text-muted hover:bg-fg/10 hover:text-fg">
              Cancel
            </button>
          )}
          <button ref={ok} type="submit" data-testid="js-dialog-ok" className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg hover:opacity-90">
            OK
          </button>
        </div>
      </form>
    </div>
  )
}
