type Marks = Record<string, number[]>

const KEY = 'react-playground.bookmarks'
const listeners = new Set<() => void>()
let saveTimer = 0

function load(): Marks {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Marks | null
    if (raw && typeof raw === 'object') {
      const clean: Marks = {}
      for (const [path, lines] of Object.entries(raw)) if (Array.isArray(lines) && lines.length) clean[path] = lines.filter((line) => Number.isInteger(line) && line > 0)
      return clean
    }
  } catch {
    /* ignore */
  }
  return {}
}

let marks = load()

export const bookmarkStore = {
  get: () => marks,
  lines: (path: string) => marks[path] ?? [],
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  set(path: string, lines: number[]) {
    const next = [...new Set(lines)].sort((a, b) => a - b)
    const prev = marks[path] ?? []
    if (prev.length === next.length && prev.every((line, index) => line === next[index])) return
    marks = { ...marks }
    if (next.length) marks[path] = next
    else delete marks[path]
    listeners.forEach((listener) => listener())
    window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(marks))
      } catch {
        /* ignore */
      }
    }, 400)
  },
  clear() {
    marks = {}
    listeners.forEach((listener) => listener())
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* ignore */
    }
  },
}
