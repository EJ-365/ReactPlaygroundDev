export type Toast = { id: number; title: string; body?: string; tone?: 'xp' | 'achievement' | 'focus' | 'info' }

let toasts: Toast[] = []
let sequence = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())

export const toastStore = {
  get: () => toasts,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  push(toast: Omit<Toast, 'id'>, ms = 4200) {
    const id = (sequence += 1)
    toasts = [...toasts.slice(-3), { ...toast, id }]
    emit()
    window.setTimeout(() => toastStore.dismiss(id), ms)
  },
  dismiss(id: number) {
    if (!toasts.some((toast) => toast.id === id)) return
    toasts = toasts.filter((toast) => toast.id !== id)
    emit()
  },
}
