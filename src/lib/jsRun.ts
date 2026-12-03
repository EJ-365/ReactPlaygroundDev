import { PRELUDE } from './nodeRunner'

export type JsLine = { id: number; stream: 'out' | 'err' | 'info'; text: string; file?: string; line?: number; count: number }
export type JsAsk = { kind: 'alert' | 'confirm' | 'prompt'; message: string; def: string }
export type JsStatus = 'idle' | 'running' | 'asking' | 'done' | 'error' | 'stopped' | 'timeout'
type State = { lines: JsLine[]; dropped: number; status: JsStatus; ms: number; startedAt: number; ask: JsAsk | null; auto: boolean; entry: string; version: number }

const MAX_LINES = 5000
export const AUTO_LIMIT_MS = 5000

/** Runs inside the worker before Node's console shim: tags each output with the caller's line, batches posts so huge loops stay fast, and makes alert/confirm/prompt work. */
const PRE = String.raw`(() => {
  const cfg = self.__pgCfg;
  Error.stackTraceLimit = 40;
  const realPost = self.postMessage.bind(self);
  const setT = self.setTimeout.bind(self);
  const clearT = self.clearTimeout.bind(self);
  const blobs = (stack) => (String(stack || '').match(/blob:[^\s)]+?:\d+:\d+/g) || []).map((hit) => { const m = hit.match(/^(.*):(\d+):(\d+)$/); return { url: m[1], line: Number(m[2]) }; });
  const own = (blobs(new Error().stack)[0] || {}).url;
  const where = (stack) => blobs(stack).find((frame) => frame.url !== own) || null;
  let seq = 0;
  let buf = [];
  let windowStart = -1e9;
  let sent = 0;
  let timer = 0;
  const flush = () => {
    if (timer) { clearT(timer); timer = 0; }
    if (buf.length) { realPost({ type: 'batch', items: buf }); buf = []; }
  };
  self.postMessage = (message) => {
    if (message && (message.type === 'out' || message.type === 'clear')) {
      const at = message.type === 'out' ? where(new Error().stack) : null;
      buf.push({ seq: seq++, clear: message.type === 'clear', stream: message.stream, text: message.text, url: at && at.url, line: at && at.line });
      const now = performance.now();
      if (now - windowStart > 30) { windowStart = now; sent = 0; }
      if (sent < 100 || buf.length > 400) { sent += buf.length; flush(); }
      else if (!timer) timer = setT(flush, 30);
      return;
    }
    flush();
    realPost(message);
  };
  const report = (error) => {
    const at = where(error && error.stack);
    if (at) { flush(); realPost({ type: 'error-at', url: at.url, line: at.line }); }
  };
  self.addEventListener('error', (event) => report(event.error));
  self.addEventListener('unhandledrejection', (event) => report(event.reason));
  let asked = 0;
  const ask = (kind, message, def) => {
    if (asked < cfg.answers.length) return cfg.answers[asked++];
    flush();
    realPost({ type: 'ask', kind, message: message === undefined ? '' : String(message), def: def === undefined || def === null ? '' : String(def), seq });
    const until = Date.now() + 600000;
    while (Date.now() < until) {}
    return null;
  };
  self.alert = (message) => { ask('alert', message); };
  self.confirm = (message) => ask('confirm', message) === true;
  self.prompt = (message, def) => { const value = ask('prompt', message, def); return value == null ? null : String(value); };
  let seed = cfg.seed >>> 0;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  self.window = self;
})();
`

const IMPORT = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])([^'"\n]+)\2/g

function resolve(from: string, spec: string, files: Record<string, string>) {
  const parts = from.split('/').slice(0, -1)
  for (const part of spec.split('/')) {
    if (part === '..') parts.pop()
    else if (part && part !== '.') parts.push(part)
  }
  const base = parts.join('/')
  return [base, `${base}.js`, `${base}.mjs`, `${base}/index.js`].find((path) => files[path] != null)
}

type Built = { entryUrl: string; paths: Map<string, string>; revoke: () => void }

function build(files: Record<string, string>, entry: string, cfg: { answers: unknown[]; seed: number }): Built {
  const urls = new Map<string, string>()
  const paths = new Map<string, string>()
  const created: string[] = []
  const blob = (text: string) => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }))
    created.push(url)
    return url
  }
  const prelude = blob(`self.__pgCfg = ${JSON.stringify(cfg)};\n${PRE}\n${PRELUDE}`)
  const visiting: string[] = []
  const load = (path: string): string => {
    const done = urls.get(path)
    if (done) return done
    if (visiting.includes(path)) throw new Error(`Circular import: ${[...visiting.slice(visiting.indexOf(path)), path].join(' → ')}. Move the shared code into a third file.`)
    visiting.push(path)
    const source = files[path].replace(IMPORT, (match, head: string, quote: string, spec: string) => {
      if (spec.startsWith('.') || spec.startsWith('/')) {
        const target = resolve(path, spec.replace(/^\//, './'), files)
        if (!target) throw new Error(`${path}: cannot find module '${spec}'`)
        return `${head}${quote}${load(target)}${quote}`
      }
      if (/^(https?:|blob:|data:)/.test(spec)) return match
      return `${head}${quote}https://esm.sh/${spec.replace(/^node:/, '')}${quote}`
    })
    visiting.pop()
    const text = path === entry ? `import ${JSON.stringify(prelude)};${source}\n;globalThis.__pgEnd();\n` : source
    const url = blob(text)
    urls.set(path, url)
    paths.set(url, path)
    return url
  }
  const entryUrl = load(entry)
  return { entryUrl, paths, revoke: () => created.forEach((url) => URL.revokeObjectURL(url)) }
}

let state: State = { lines: [], dropped: 0, status: 'idle', ms: 0, startedAt: 0, ask: null, auto: false, entry: '', version: 0 }
const listeners = new Set<() => void>()
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch, version: state.version + 1 }
  listeners.forEach((listener) => listener())
}

let worker: Worker | null = null
let built: Built | null = null
let limit = 0
let lineId = 0
let session = { files: {} as Record<string, string>, entry: '', answers: [] as unknown[], seed: 1, skip: 0, auto: false, activeMs: 0, segmentAt: 0 }
let pendingError: { file: string; line: number } | null = null

function teardown() {
  window.clearTimeout(limit)
  worker?.terminate()
  worker = null
  built?.revoke()
  built = null
}

function push(lines: JsLine[], item: Omit<JsLine, 'id' | 'count'>) {
  const prev = lines[lines.length - 1]
  if (prev && prev.text === item.text && prev.stream === item.stream && prev.file === item.file && prev.line === item.line) {
    lines[lines.length - 1] = { ...prev, count: prev.count + 1 }
    return
  }
  lines.push({ ...item, id: lineId++, count: 1 })
}

function finish(status: JsStatus, note?: string) {
  const ms = session.activeMs + (performance.now() - session.segmentAt)
  teardown()
  const lines = [...state.lines]
  if (note) push(lines, { stream: 'info', text: note })
  set({ status, ms, lines })
}

function start() {
  teardown()
  pendingError = null
  try {
    built = build(session.files, session.entry, { answers: session.answers, seed: session.seed })
  } catch (error) {
    set({ status: 'error', lines: [...state.lines, { id: lineId++, stream: 'err', text: error instanceof Error ? error.message : String(error), count: 1 }] })
    return
  }
  const paths = built.paths
  let seen = 0
  const current = new Worker(built.entryUrl, { type: 'module', name: session.entry })
  worker = current
  session.segmentAt = performance.now()
  current.onmessage = (event: MessageEvent) => {
    if (worker !== current) return
    const data = event.data as { type: string; items?: { seq: number; clear: boolean; stream: 'out' | 'err'; text: string; url?: string; line?: number }[]; url?: string; line?: number; kind?: JsAsk['kind']; message?: string; def?: string; seq?: number; code?: number }
    if (data.type === 'batch' && data.items) {
      let lines = state.lines
      let copied = false
      let dropped = state.dropped
      for (const item of data.items) {
        seen = item.seq + 1
        if (item.seq < session.skip) continue
        if (!copied) {
          lines = [...lines]
          copied = true
        }
        if (item.clear) {
          lines = []
          dropped = 0
          continue
        }
        const file = item.url ? paths.get(item.url) : undefined
        let line = file ? item.line : undefined
        let at = file
        if (!at && item.stream === 'err' && pendingError) {
          at = pendingError.file
          line = pendingError.line
          pendingError = null
        }
        push(lines, { stream: item.stream, text: item.text, file: at, line })
      }
      if (lines.length > MAX_LINES) {
        dropped += lines.length - MAX_LINES
        lines = lines.slice(-MAX_LINES)
      }
      if (copied) set({ lines, dropped })
    } else if (data.type === 'error-at' && data.url) {
      const file = paths.get(data.url)
      if (file && data.line) pendingError = { file, line: data.line }
    } else if (data.type === 'ask' && data.kind) {
      session.activeMs += performance.now() - session.segmentAt
      session.skip = Math.max(session.skip, data.seq ?? seen)
      teardown()
      set({ status: 'asking', ask: { kind: data.kind, message: data.message ?? '', def: data.def ?? '' } })
    } else if (data.type === 'exit') {
      finish(data.code ? 'error' : 'done')
    }
  }
  current.onerror = (event) => {
    event.preventDefault()
    if (worker !== current) return
    const file = event.filename ? paths.get(event.filename) : undefined
    const lines = [...state.lines]
    push(lines, { stream: 'err', text: event.message || 'The script could not start. Check imports from packages and your connection.', file, line: file ? event.lineno : undefined })
    state = { ...state, lines }
    finish('error')
  }
  if (session.auto) {
    const left = AUTO_LIMIT_MS - session.activeMs
    limit = window.setTimeout(() => {
      if (worker === current) finish('timeout', `Stopped after ${AUTO_LIMIT_MS / 1000} s: this looks like an endless loop. Press Run (Ctrl+Enter) to run it with no time limit.`)
    }, Math.max(left, 200))
  }
}

const AUTO_KEY = 'react-playground.js.autorun'
let autoRun = (() => {
  try {
    return localStorage.getItem(AUTO_KEY) !== '0'
  } catch {
    return true
  }
})()

export const isJsFile = (path: string) => /\.m?js$/i.test(path)

export function pickJsEntry(files: Record<string, string>, preferred: string[]) {
  const hit = preferred.find((path) => path && isJsFile(path) && files[path] != null)
  if (hit) return hit
  return Object.keys(files).find((path) => /\.(m?js)$/.test(path)) ?? null
}

export const jsRunStore = {
  get: () => state,
  autoRun: () => autoRun,
  setAutoRun(value: boolean) {
    autoRun = value
    try {
      localStorage.setItem(AUTO_KEY, value ? '1' : '0')
    } catch {
      /* storage unavailable */
    }
    set({})
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  run(files: Record<string, string>, entry: string, auto = false) {
    session = { files, entry, answers: [], seed: (Math.random() * 2 ** 32) >>> 0, skip: 0, auto, activeMs: 0, segmentAt: performance.now() }
    lineId = 0
    set({ lines: [], dropped: 0, status: 'running', ms: 0, startedAt: Date.now(), ask: null, auto, entry })
    start()
  },
  answer(value: unknown) {
    if (state.status !== 'asking') return
    session.answers = [...session.answers, value]
    set({ status: 'running', ask: null })
    start()
  },
  stop() {
    if (state.status === 'running') finish('stopped', 'Stopped.')
    else if (state.status === 'asking') {
      set({ ask: null })
      finish('stopped', 'Stopped.')
    }
  },
  clear() {
    set({ lines: [], dropped: 0 })
  },
}
