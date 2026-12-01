import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Columns2, FileX2, History, Pencil, RotateCcw, Save, ShieldCheck, Trash2, X } from 'lucide-react'
import type { editor as EditorApi } from 'monaco-editor'
import { fileMeta } from '../lib/files'
import { historyStore, lineChanges, type Snapshot } from '../lib/history'
import { editEvents } from '../lib/editEvents'
import { FileIcon } from './FileIcon'

type Props = {
  workspace: string
  active: string
  getFiles: () => Record<string, string>
  onCompare: (path: string, snap: Snapshot) => void
  onRestore: (path: string, text: string) => void
}

function reasonIcon(reason: string) {
  if (reason === 'Deleted') return <Trash2 size={13} className="text-rose-400" />
  if (reason.startsWith('Before')) return <ShieldCheck size={13} className="text-sky-400" />
  if (reason === 'Restored') return <RotateCcw size={13} className="text-emerald-400" />
  if (reason === 'Saved') return <Save size={13} className="text-accent" />
  return <Pencil size={13} className="text-muted" />
}

function dayLabel(at: number) {
  const date = new Date(at)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

export function ago(at: number) {
  const seconds = Math.round((Date.now() - at) / 1000)
  if (seconds < 45) return 'just now'
  if (seconds < 3600) return `${Math.round(seconds / 60)} min ago`
  return new Date(at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function HistoryView({ workspace, active, getFiles, onCompare, onRestore }: Props) {
  const version = useSyncExternalStore(historyStore.subscribe, historyStore.version)
  const edits = useSyncExternalStore(editEvents.subscribe, editEvents.version)
  const [snaps, setSnaps] = useState<Snapshot[]>([])
  const [deleted, setDeleted] = useState<{ path: string; snap: Snapshot }[]>([])
  const [, setTick] = useState(0)

  useEffect(() => {
    let live = true
    void historyStore.list(workspace, active).then((list) => live && setSnaps(list))
    void historyStore.paths(workspace).then(async (paths) => {
      const files = getFiles()
      const gone = paths.filter((path) => files[path] == null)
      const rows = await Promise.all(gone.map(async (path) => ({ path, snap: (await historyStore.list(workspace, path))[0] })))
      if (live) setDeleted(rows.filter((row): row is { path: string; snap: Snapshot } => !!row.snap))
    })
    return () => {
      live = false
    }
  }, [workspace, active, version, getFiles])

  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const current = getFiles()[active]
  const rows = useMemo(
    () =>
      snaps.map((snap, index) => {
        const older = snaps[index + 1]
        const same = snap.text === current && snaps.findIndex((other) => other.text === current) === index
        return { snap, changes: older ? lineChanges(older.text, snap.text) : null, same }
      }),
    // edits refreshes the "matches current" flag while typing.
    [snaps, current, edits],
  )

  let lastDay = ''
  return (
    <div className="flex h-full w-full flex-col bg-sidebar" data-testid="history-view">
      <div className="flex h-10 shrink-0 items-center justify-between px-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/75">Timeline</span>
        <span className="flex min-w-0 items-center gap-1 truncate pl-2 text-[11px] text-muted/70">
          <FileIcon path={active} size={12} />
          {active.split('/').pop()}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto pb-4">
        {rows.length === 0 && (
          <div className="px-4 py-2 text-[12px] leading-relaxed text-muted/80">
            <p className="mb-1 flex items-center gap-1.5 font-medium text-fg/85"><History size={13} /> No versions yet</p>
            Start typing. A version is kept when you pause, before resets, uploads and restores, and when a file is deleted. Everything stays in this browser.
          </div>
        )}
        {rows.map(({ snap, changes, same }) => {
          const day = dayLabel(snap.at)
          const header = day !== lastDay
          lastDay = day
          return (
            <div key={snap.at}>
              {header && <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted/60">{day}</p>}
              <div className="group flex items-center gap-2 px-3 py-1 hover:bg-fg/5" data-testid="history-item">
                <button type="button" title="Compare this version with your current code" onClick={() => onCompare(active, snap)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-[12.5px]">
                  {reasonIcon(snap.reason)}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-fg/90">{snap.reason}{same && <span className="ml-1.5 rounded bg-emerald-500/15 px-1 text-[9px] font-semibold text-emerald-400">CURRENT</span>}</span>
                    <span className="block text-[10.5px] text-muted/70">
                      {ago(snap.at)}
                      {changes && (changes.added || changes.removed) ? (
                        <>
                          {' · '}
                          <span className="text-emerald-400">+{changes.added}</span> <span className="text-rose-400">−{changes.removed}</span>
                        </>
                      ) : null}
                    </span>
                  </span>
                </button>
                {!same && (
                  <button type="button" title="Restore this version" aria-label="Restore this version" onClick={() => onRestore(active, snap.text)} className="rounded p-1 text-muted opacity-0 hover:bg-fg/10 hover:text-fg focus:opacity-100 group-hover:opacity-100">
                    <RotateCcw size={13} />
                  </button>
                )}
              </div>
            </div>
          )
        })}
        {deleted.length > 0 && (
          <div className="mt-3 border-t border-fg/10 pt-2" data-testid="deleted-files">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted/60">Deleted files</p>
            {deleted.map(({ path, snap }) => (
              <div key={path} className="group flex items-center gap-2 px-3 py-1 hover:bg-fg/5">
                <button type="button" title="Preview the last version of this file" onClick={() => onCompare(path, snap)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-[12.5px]">
                  <FileX2 size={13} className="shrink-0 text-rose-400" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-fg/80">{path}</span>
                    <span className="block text-[10.5px] text-muted/70">deleted {ago(snap.at)}</span>
                  </span>
                </button>
                <button type="button" title="Bring this file back" onClick={() => onRestore(path, snap.text)} className="rounded px-1.5 py-0.5 text-[11px] text-accent hover:bg-accent/15">
                  Restore
                </button>
                <button type="button" title="Forget this file's history" aria-label="Forget this file's history" onClick={() => void historyStore.remove(workspace, path)} className="rounded p-1 text-muted opacity-0 hover:bg-fg/10 hover:text-fg group-hover:opacity-100">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export type DiffLabels = { left?: string; right?: string; restore?: string }

export function HistoryDiff({ path, snap, current, onRestore, onClose, labels = {} }: { path: string; snap: Snapshot; current: string | undefined; onRestore: () => void; onClose: () => void; labels?: DiffLabels }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const diffRef = useRef<EditorApi.IStandaloneDiffEditor | null>(null)
  const [inline, setInline] = useState(() => window.innerWidth < 900)
  const changes = lineChanges(snap.text, current ?? '')

  useEffect(() => {
    let disposed = false
    const models: EditorApi.ITextModel[] = []
    void import('../lib/monacoSetup').then(({ monaco }) => {
      if (disposed || !hostRef.current) return
      const language = fileMeta(path).monaco
      const original = monaco.editor.createModel(snap.text, language)
      const modified = monaco.editor.createModel(current ?? '', language)
      models.push(original, modified)
      const diff = monaco.editor.createDiffEditor(hostRef.current, {
        readOnly: true,
        originalEditable: false,
        automaticLayout: true,
        renderSideBySide: !inline,
        minimap: { enabled: false },
        fontSize: 13,
        scrollBeyondLastLine: false,
        renderOverviewRuler: true,
      })
      diff.setModel({ original, modified })
      diffRef.current = diff
    })
    return () => {
      disposed = true
      diffRef.current?.dispose()
      diffRef.current = null
      models.forEach((model) => model.dispose())
    }
    // inline is applied live below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, snap, current])

  useEffect(() => {
    diffRef.current?.updateOptions({ renderSideBySide: !inline })
  }, [inline])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-3 sm:p-8" onMouseDown={onClose} data-testid="history-diff">
      <div className="streak-card flex h-full max-h-[860px] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-fg/10 bg-elevated shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex flex-wrap items-center gap-2 border-b border-fg/10 px-4 py-2.5 text-[12px]">
          <History size={15} className="text-accent" />
          <p className="min-w-0 flex-1 truncate">
            <b className="font-semibold">{path}</b>
            <span className="text-muted"> · {snap.reason}, {new Date(snap.at).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })} ↔ {current == null ? 'deleted' : 'current'}</span>
          </p>
          <span className="font-mono text-[11px]"><span className="text-emerald-400">+{changes.added}</span> <span className="text-rose-400">−{changes.removed}</span></span>
          <button type="button" onClick={() => setInline((value) => !value)} title={inline ? 'Show side by side' : 'Show inline'} className="flex items-center gap-1 rounded-md bg-fg/10 px-2 py-1 hover:bg-fg/15">
            <Columns2 size={12} /> {inline ? 'Side by side' : 'Inline'}
          </button>
          <button type="button" data-testid="history-restore" onClick={onRestore} disabled={snap.text === current} className="flex items-center gap-1 rounded-md bg-accent px-2.5 py-1 font-semibold text-accent-fg hover:brightness-110 disabled:opacity-50">
            <RotateCcw size={12} /> {labels.restore ?? (current == null ? 'Restore file' : 'Restore this version')}
          </button>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded p-1 text-muted hover:bg-fg/10 hover:text-fg">
            <X size={15} />
          </button>
        </div>
        <div className="flex justify-between border-b border-fg/10 bg-fg/[0.03] px-4 py-1 text-[10.5px] text-muted">
          <span>Left: {labels.left ?? 'saved version (read-only)'}</span>
          <span>Right: {labels.right ?? (current == null ? 'file is deleted' : 'your code now')}</span>
        </div>
        <div ref={hostRef} className="min-h-0 flex-1" />
      </div>
    </div>
  )
}
