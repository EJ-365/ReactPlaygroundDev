import { useEffect, useSyncExternalStore } from 'react'
import { Award, Info, Sparkles, Timer, X } from 'lucide-react'
import { progressStore } from '../lib/progress'
import { toastStore } from '../lib/toast'

const ICONS = { xp: Sparkles, achievement: Award, focus: Timer, info: Info }

export function Toasts() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.get)
  useEffect(() => {
    const id = window.setTimeout(() => progressStore.welcome(), 1200)
    return () => window.clearTimeout(id)
  }, [])
  if (!toasts.length) return null
  return (
    <div className="pointer-events-none fixed bottom-9 right-3 z-[70] flex w-80 max-w-[calc(100vw-1.5rem)] flex-col gap-2" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone ?? 'info']
        return (
          <div key={toast.id} data-testid="toast" className={`toast toast-${toast.tone ?? 'info'} pointer-events-auto flex items-start gap-3 rounded-xl border border-fg/10 bg-elevated/95 p-3 text-fg shadow-2xl backdrop-blur`}>
            <span className="toast-icon grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white">
              <Icon size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-tight">{toast.title}</p>
              {toast.body && <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{toast.body}</p>}
            </div>
            <button type="button" aria-label="Dismiss" onClick={() => toastStore.dismiss(toast.id)} className="rounded p-0.5 text-muted hover:bg-fg/10 hover:text-fg">
              <X size={13} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
