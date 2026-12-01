import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Check, ChevronDown, ChevronRight, FileText, GitBranch, GitCommitHorizontal, Undo2, Undo, RefreshCw } from 'lucide-react'
import { editEvents } from '../lib/editEvents'
import { scmStore, type Change, type Commit, changesBetween } from '../lib/scm'
import { countChanges } from '../lib/linediff'
import { FileIcon } from './FileIcon'
import { ago } from './HistoryView'

type Props = {
  workspace: string
  paths: string[]
  getFiles: () => Record<string, string>
  onDiff: (change: Change) => void
  onCommitDiff: (commit: Commit, path: string) => void
  onOpen: (path: string) => void
  onDiscard: (changes: Change[]) => void
  onCommit: (message: string) => void
  onUndo: () => void
}

export const STATUS_TONE: Record<Change['status'], string> = { M: 'text-amber-300', A: 'text-emerald-400', D: 'text-rose-400' }
const STATUS_LABEL: Record<Change['status'], string> = { M: 'Modified', A: 'Untracked', D: 'Deleted' }
const LETTER: Record<Change['status'], string> = { M: 'M', A: 'U', D: 'D' }

/** Changed files vs the last commit. Rechecks shortly after typing stops and only re-renders when the list itself changes. */
export function useChanges(workspace: string, getFiles: () => Record<string, string>, paths: string[]) {
  const [changes, setChanges] = useState<Change[]>([])
  useEffect(() => {
    let timer = 0
    let signature: string | null = null
    const run = () => {
      window.clearTimeout(timer)
      const next = scmStore.changes(workspace, getFiles())
      const key = next.map((change) => change.status + change.path).join('|')
      if (key === signature) return
      signature = key
      setChanges(next)
    }
    const later = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(run, 300)
    }
    const offEdits = editEvents.subscribe(later)
    const offRepo = scmStore.subscribe(run)
    void scmStore.open(workspace, getFiles).then(run)
    run()
    return () => {
      window.clearTimeout(timer)
      offEdits()
      offRepo()
    }
  }, [workspace, getFiles, paths])
  return changes
}

export function ScmView({ workspace, paths, getFiles, onDiff, onCommitDiff, onOpen, onDiscard, onCommit, onUndo }: Props) {
  const changes = useChanges(workspace, getFiles, paths)
  const version = useSyncExternalStore(scmStore.subscribe, scmStore.version)
  useSyncExternalStore(editEvents.subscribe, editEvents.version)
  const [message, setMessage] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [showLog, setShowLog] = useState(true)
  const box = useRef<HTMLTextAreaElement>(null)
  const [, setTick] = useState(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const log = useMemo(() => scmStore.log(workspace), [workspace, version])
  const ready = scmStore.ready(workspace)

  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const onUndone = (event: Event) => setMessage((event as CustomEvent<string>).detail)
    window.addEventListener('pg:scm-undo', onUndone)
    return () => window.removeEventListener('pg:scm-undo', onUndone)
  }, [])

  const suggestion = changes.length === 1 ? `${changes[0].status === 'A' ? 'Add' : changes[0].status === 'D' ? 'Delete' : 'Update'} ${changes[0].path.split('/').pop()}` : changes.length ? `Update ${changes.length} files` : ''
  const commit = () => {
    if (!changes.length) return
    onCommit(message.trim() || suggestion)
    setMessage('')
  }

  return (
    <div className="flex h-full w-full flex-col bg-sidebar" data-testid="scm-view">
      <div className="flex h-9 shrink-0 items-center justify-between px-4 text-[11px] font-semibold uppercase tracking-wider text-muted">
        <span>Source Control</span>
        <span className="flex items-center gap-1 normal-case tracking-normal" title="Commits are saved in this browser">
          <GitBranch size={12} /> main
        </span>
      </div>
      <div className="px-3 pb-2">
        <textarea
          ref={box}
          data-testid="scm-message"
          value={message}
          rows={Math.min(5, Math.max(1, message.split('\n').length))}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
              event.preventDefault()
              commit()
            }
          }}
          placeholder={suggestion ? `Message (Ctrl+Enter to commit on "main")\n${suggestion}` : 'Message (Ctrl+Enter to commit on "main")'}
          className="w-full resize-none rounded-md border border-fg/10 bg-fg/[0.05] px-2 py-1.5 text-[12px] leading-snug outline-none placeholder:text-muted/60 focus:border-accent"
        />
        <button
          type="button"
          data-testid="scm-commit"
          disabled={!changes.length}
          onClick={commit}
          className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-md bg-accent px-2 py-1.5 text-[12px] font-semibold text-accent-fg hover:brightness-110 disabled:opacity-40"
        >
          <Check size={13} /> {changes.length ? `Commit ${changes.length} file${changes.length === 1 ? '' : 's'}` : 'Nothing to commit'}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto pb-3">
        <div className="group flex items-center px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
          <span className="flex-1 pl-1">Changes</span>
          {changes.length > 0 && (
            <button type="button" title="Discard all changes" aria-label="Discard all changes" onClick={() => onDiscard(changes)} className="mr-1 rounded p-0.5 opacity-0 hover:bg-fg/10 hover:text-fg group-hover:opacity-100">
              <Undo2 size={13} />
            </button>
          )}
          <span className="rounded-full bg-fg/10 px-1.5 text-[10px] font-medium normal-case">{changes.length}</span>
        </div>
        {!ready ? (
          <p className="px-4 py-2 text-[12px] text-muted"><RefreshCw size={12} className="mr-1 inline animate-spin" /> Opening repository…</p>
        ) : !changes.length ? (
          <p className="px-4 py-2 text-[12px] leading-relaxed text-muted/80">No changes since your last commit. Edit a file and it shows up here with what changed.</p>
        ) : (
          changes.map((change) => <ChangeRow key={change.path} change={change} getFiles={getFiles} workspace={workspace} onDiff={onDiff} onOpen={onOpen} onDiscard={onDiscard} />)
        )}
        <button type="button" onClick={() => setShowLog((value) => !value)} className="mt-2 flex w-full items-center gap-1 border-t border-fg/10 px-2 pb-1 pt-2 text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
          {showLog ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          <span className="flex-1">Commits</span>
          {log.length > 1 && (
            <span
              role="button"
              tabIndex={0}
              title="Undo last commit (keeps your files)"
              aria-label="Undo last commit"
              onClick={(event) => {
                event.stopPropagation()
                onUndo()
              }}
              className="rounded p-0.5 normal-case hover:bg-fg/10 hover:text-fg"
            >
              <Undo size={13} />
            </span>
          )}
        </button>
        {showLog &&
          log.map((item, index) => {
            const parent = scmStore.parent(workspace, item.id)
            const files = parent ? changesBetween(parent.files, item.files) : Object.keys(item.files).sort().map((path) => ({ path, status: 'A' as const }))
            const expanded = open === item.id
            return (
              <div key={item.id} data-testid="scm-commit-row">
                <button type="button" onClick={() => setOpen(expanded ? null : item.id)} className="flex w-full items-start gap-2 px-3 py-1 text-left hover:bg-fg/5">
                  <span className="relative mt-0.5 flex w-3 shrink-0 justify-center">
                    <GitCommitHorizontal size={14} className={index === 0 ? 'text-accent' : 'text-muted'} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] text-fg/90">{item.message}</span>
                    <span className="block text-[10.5px] text-muted">
                      <span className="font-mono">{item.id.slice(0, 7)}</span> · {ago(item.at)} · {files.length} file{files.length === 1 ? '' : 's'}
                      {index === 0 && <span className="ml-1.5 rounded bg-accent/20 px-1 text-[9px] font-semibold text-accent">HEAD</span>}
                    </span>
                  </span>
                </button>
                {expanded &&
                  files.map((file) => (
                    <button key={file.path} type="button" title={`Compare ${file.path} at this commit with your code now`} onClick={() => onCommitDiff(item, file.path)} className="flex w-full items-center gap-2 py-0.5 pl-9 pr-3 text-left text-[12px] hover:bg-fg/5">
                      <FileIcon path={file.path} size={13} />
                      <span className="min-w-0 flex-1 truncate">{file.path}</span>
                      <span className={`font-mono text-[11px] ${STATUS_TONE[file.status]}`}>{file.status}</span>
                    </button>
                  ))}
              </div>
            )
          })}
      </div>
    </div>
  )
}

function ChangeRow({ change, getFiles, workspace, onDiff, onOpen, onDiscard }: { change: Change; getFiles: () => Record<string, string>; workspace: string; onDiff: (change: Change) => void; onOpen: (path: string) => void; onDiscard: (changes: Change[]) => void }) {
  const name = change.path.split('/').pop() ?? change.path
  const folder = change.path.includes('/') ? change.path.slice(0, change.path.lastIndexOf('/')) : ''
  const stats = countChanges(scmStore.headFiles(workspace)?.[change.path] ?? '', getFiles()[change.path] ?? '')
  return (
    <div className="group flex items-center gap-2 px-3 py-0.5 hover:bg-fg/5" data-testid="scm-change">
      <button type="button" onClick={() => onDiff(change)} title={`${change.path} · ${STATUS_LABEL[change.status]} · +${stats.added} −${stats.removed}. Click to see what changed`} className="flex min-w-0 flex-1 items-center gap-2 py-0.5 text-left text-[12.5px]">
        <FileIcon path={change.path} size={14} />
        <span className={`truncate ${change.status === 'D' ? 'line-through opacity-70' : ''}`}>{name}</span>
        {folder && <span className="truncate text-[11px] text-muted/70">{folder}</span>}
      </button>
      <span className="hidden shrink-0 items-center group-hover:flex">
        {change.status !== 'D' && (
          <button type="button" title="Open file" aria-label={`Open ${change.path}`} onClick={() => onOpen(change.path)} className="rounded p-0.5 text-muted hover:bg-fg/10 hover:text-fg">
            <FileText size={13} />
          </button>
        )}
        <button type="button" title="Discard changes" aria-label={`Discard changes in ${change.path}`} onClick={() => onDiscard([change])} className="rounded p-0.5 text-muted hover:bg-fg/10 hover:text-fg">
          <Undo2 size={13} />
        </button>
      </span>
      <span className={`w-3 shrink-0 text-center font-mono text-[11px] font-semibold ${STATUS_TONE[change.status]}`} title={STATUS_LABEL[change.status]}>{LETTER[change.status]}</span>
    </div>
  )
}
