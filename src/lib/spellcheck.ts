import type * as MonacoApi from 'monaco-editor'
import type { editor as EditorApi, IRange } from 'monaco-editor'
import { scanSyntax } from './jsxSyntax'
import { settingsStore } from './settings'

type Monaco = typeof MonacoApi
type Kind = 'prose' | 'comment' | 'string'
type Segment = { start: number; end: number; kind: Kind }
type Issue = { owner: 'spelling' | 'grammar'; range: IRange; message: string; word?: string; fixes: string[] }
type CodeConfig = { line: string[]; block: [string, string][]; quotes: string; triple?: boolean; regex?: boolean; jsx?: boolean }

const JS: CodeConfig = { line: ['//'], block: [['/*', '*/']], quotes: '\'"`', regex: true }
const C_LIKE: CodeConfig = { line: ['//'], block: [['/*', '*/']], quotes: '"' }
const HASH: CodeConfig = { line: ['#'], block: [], quotes: '"' }
const DASH: CodeConfig = { line: ['--'], block: [], quotes: '"' }
const PY: CodeConfig = { line: ['#'], block: [], quotes: '\'"', triple: true }
const CSS: CodeConfig = { line: [], block: [['/*', '*/']], quotes: '' }
const SCSS: CodeConfig = { line: ['//'], block: [['/*', '*/']], quotes: '' }

const FAMILIES: Record<string, CodeConfig> = {
  javascript: JS, typescript: JS, python: PY, css: CSS, scss: SCSS, less: SCSS,
  cpp: C_LIKE, c: C_LIKE, java: C_LIKE, csharp: C_LIKE, go: C_LIKE, rust: C_LIKE, kotlin: C_LIKE, swift: C_LIKE,
  dart: C_LIKE, scala: C_LIKE, 'objective-c': C_LIKE, php: { ...C_LIKE, line: ['//', '#'] }, fsharp: C_LIKE, solidity: C_LIKE,
  ruby: HASH, shell: HASH, perl: HASH, r: HASH, yaml: HASH, powershell: HASH, dockerfile: HASH, ini: HASH, elixir: HASH,
  julia: HASH, coffeescript: HASH, tcl: HASH, hcl: HASH, lua: DASH, sql: DASH,
}

const TECH = new Set(
  `api apis app apps async await bool boolean btn cli config configs const css dev devs dom eslint esbuild env enum
  func funcs github href html http https iframe img init js json jsx kbd localhost lorem ipsum dolor amet consectetur
  adipiscing elit sed eiusmod tempor incididunt labore dolore magna aliqua minim veniam npm nav noopener noreferrer
  nowrap param params pre preload props px py pyodide readme regex repo repos rem rgb rgba hsl hsla src stdin stdout
  stderr svg tailwind tsx ts typescript ui url urls usestate useeffect usememo useref usecallback utf vite vscode webpack
  todo fixme wasm webassembly frontend backend fullstack middleware namespace namespaces boolean enums args argv
  monaco prettier lucide jsx tsx ul ol li td tr th textarea onclick onchange stylesheet viewport favicon webmanifest
  inline unmount rerender rerenders refactor refactored hardcoded lifecycle runtime runtimes sandboxed lookup
  dropdown tooltip tooltips navbar sidebar dataset datasets checkbox checkboxes textbox submenu codebase hotkey
  hotkeys keybinding keybindings wireframe mockup mockups webhook webhooks emoji emojis resize resizable
  arial helvetica roboto inter segoe consolas menlo monospace serif sans ok okay vs png jpg jpeg gif webp ico
  println printf scanf cout cin endl std iostream nullptr usize isize impl struct structs enum fn mut println
  goroutine goroutines def elif kwargs init dict dicts tuple tuples lambda numpy pandas matplotlib
  ctrl cmd alt esc intellisense tailwindcss postcss autoprefixer jsdoc tsconfig nodejs devtools`.split(/\s+/),
)

const AN_SOUND = /^(hour|honest|honou?r|heir|herb(?!al))/i
const A_SOUND = /^(uni(?!n)|use|usa|usu|uti|ura|ure|uri|uro|eu|ewe|one|once|ubiq)/i
const FUNCTION_WORDS = new Set(['in', 'on', 'of', 'or', 'and', 'is', 'as', 'at', 'if', 'it', 'to', 'up', 'an', 'a', 'are', 'was', 'were', 'be', 'by', 'so', 'no', 'not'])
const REPEAT_OK = new Set(['that', 'had', 'is', 'do', 'bye', 'no', 'yeah', 'ha', 'very', 'so', 'go', 'la', 'na'])
const ABBREVIATIONS = new Set(['e.g', 'i.e', 'eg', 'ie', 'etc', 'vs', 'mr', 'mrs', 'ms', 'dr', 'st', 'no', 'fig', 'approx', 'cf', 'al'])
const PHRASES: [RegExp, (match: RegExpExecArray) => string][] = [
  [/\b(could|should|would|must|might) of\b/gi, (m) => `${m[1]} have`],
  [/\balot\b/gi, (m) => (m[0][0] === 'A' ? 'A lot' : 'a lot')],
  [/\b(more|less|better|worse|rather|greater|fewer|faster|slower|larger|smaller|bigger|higher|lower|older|newer|easier|harder) then\b/gi, (m) => `${m[1]} than`],
  [/\byour welcome\b/gi, (m) => (m[0][0] === 'Y' ? "You're welcome" : "you're welcome")],
  [/\bit['\u2019]s own\b/gi, () => 'its own'],
  [/\bthere own\b/gi, () => 'their own'],
  [/\birregardless\b/gi, (m) => (m[0][0] === 'I' ? 'Regardless' : 'regardless')],
  [/\bcan not\b/gi, (m) => (m[0][0] === 'C' ? 'Cannot' : 'cannot')],
  [/\bsuppose to\b/gi, () => 'supposed to'],
  [/\beach others\b/gi, () => "each other's"],
  [/\bloose (weight|track|focus)\b/gi, (m) => `lose ${m[1]}`],
]

function codeSegments(text: string, config: CodeConfig): Segment[] {
  const segments: Segment[] = []
  const jsxText = config.jsx ? scanSyntax(text, true).filter((span) => span.kind === 'jsx-text') : []
  let span = 0
  const n = text.length
  let i = 0
  const prevChar = (from: number) => {
    let j = from - 1
    while (j >= 0 && (text[j] === ' ' || text[j] === '\t')) j -= 1
    return j < 0 ? '' : text[j]
  }
  const skipString = (from: number) => {
    const before = text.slice(Math.max(0, from - 40), from)
    if (/(?:\bfrom|\bimport|\brequire\(|\bimport\()\s*$/.test(before)) return false
    const attr = /([\w-]+)=\{?\s*$/.exec(before)
    return Boolean(attr && !/^(alt|title|placeholder|aria-label|label)$/.test(attr[1]))
  }
  while (i < n) {
    while (span < jsxText.length && jsxText[span].end <= i) span += 1
    if (span < jsxText.length && jsxText[span].start === i) {
      segments.push({ start: jsxText[span].start, end: jsxText[span].end, kind: 'prose' })
      i = jsxText[span].end
      continue
    }
    const line = config.line.find((token) => text.startsWith(token, i))
    if (line) {
      const end = text.indexOf('\n', i)
      const stop = end < 0 ? n : end
      segments.push({ start: i + line.length, end: stop, kind: 'comment' })
      i = stop
      continue
    }
    const block = config.block.find(([open]) => text.startsWith(open, i))
    if (block) {
      const end = text.indexOf(block[1], i + block[0].length)
      const stop = end < 0 ? n : end
      segments.push({ start: i + block[0].length, end: stop, kind: 'comment' })
      i = stop + block[1].length
      continue
    }
    const ch = text[i]
    if (config.triple && (text.startsWith('"""', i) || text.startsWith("'''", i))) {
      const quote = text.slice(i, i + 3)
      const end = text.indexOf(quote, i + 3)
      const stop = end < 0 ? n : end
      segments.push({ start: i + 3, end: stop, kind: 'string' })
      i = stop + 3
      continue
    }
    if (config.quotes.includes(ch)) {
      const skip = skipString(i)
      let start = i + 1
      let j = i + 1
      while (j < n && text[j] !== ch) {
        if (text[j] === '\\') j += 1
        else if (text[j] === '\n' && ch !== '`') break
        else if (ch === '`' && text[j] === '$' && text[j + 1] === '{') {
          if (!skip) segments.push({ start, end: j, kind: 'string' })
          let depth = 0
          while (j < n) {
            if (text[j] === '{') depth += 1
            else if (text[j] === '}' && --depth === 0) break
            j += 1
          }
          start = j + 1
        }
        j += 1
      }
      if (!skip) segments.push({ start, end: Math.min(j, n), kind: 'string' })
      i = j + 1
      continue
    }
    if (config.regex && ch === '/' && '(,=:[!&|?{};'.includes(prevChar(i) || ';')) {
      let j = i + 1
      let inClass = false
      while (j < n && text[j] !== '\n') {
        if (text[j] === '\\') j += 1
        else if (text[j] === '[') inClass = true
        else if (text[j] === ']') inClass = false
        else if (text[j] === '/' && !inClass) break
        j += 1
      }
      i = j + 1
      continue
    }
    i += 1
  }
  return segments
}

function htmlSegments(text: string): Segment[] {
  const segments: Segment[] = []
  const n = text.length
  let i = 0
  let textStart = 0
  const flush = (end: number) => {
    if (end > textStart) segments.push({ start: textStart, end, kind: 'prose' })
  }
  while (i < n) {
    if (text.startsWith('<!--', i)) {
      flush(i)
      const end = text.indexOf('-->', i + 4)
      const stop = end < 0 ? n : end
      segments.push({ start: i + 4, end: stop, kind: 'comment' })
      i = textStart = stop + 3
      continue
    }
    if (text[i] === '<' && /[A-Za-z/!]/.test(text[i + 1] ?? '')) {
      flush(i)
      const closing = text[i + 1] === '/'
      const tag = /^<\/?([A-Za-z][\w-]*)/.exec(text.slice(i, i + 40))?.[1]?.toLowerCase() ?? ''
      let j = i + 1
      while (j < n && text[j] !== '>') {
        if (text[j] === '"' || text[j] === "'") {
          const quote = text[j]
          const close = text.indexOf(quote, j + 1)
          const name = /([\w-]+)\s*=\s*$/.exec(text.slice(i, j))?.[1]?.toLowerCase()
          if (close > 0 && name && /^(alt|title|placeholder|aria-label|label|content)$/.test(name)) segments.push({ start: j + 1, end: close, kind: 'string' })
          j = close < 0 ? n : close
        }
        j += 1
      }
      i = j + 1
      if (!closing && (tag === 'script' || tag === 'style') && text[j - 1] !== '/') {
        const close = text.toLowerCase().indexOf(`</${tag}`, i)
        const stop = close < 0 ? n : close
        const inner = codeSegments(text.slice(i, stop), tag === 'script' ? JS : CSS)
        for (const segment of inner) segments.push({ ...segment, start: segment.start + i, end: segment.end + i })
        i = stop
      }
      textStart = i
      continue
    }
    i += 1
  }
  flush(n)
  return segments
}

function proseSegments(text: string, markdown: boolean): Segment[] {
  const masks: [number, number][] = []
  const mask = (pattern: RegExp) => {
    for (const match of text.matchAll(pattern)) masks.push([match.index, match.index + match[0].length])
  }
  if (markdown) {
    mask(/^(```|~~~)[^\n]*\n[\s\S]*?(^\1|$(?![\s\S]))/gm)
    mask(/`[^`\n]+`/g)
    mask(/\]\([^)\n]*\)/g)
    mask(/<[^>\n]+>/g)
    mask(/^ {4,}.*$/gm)
  }
  masks.sort((a, b) => a[0] - b[0])
  const segments: Segment[] = []
  let at = 0
  for (const [start, end] of masks) {
    if (start > at) segments.push({ start: at, end: start, kind: 'prose' })
    at = Math.max(at, end)
  }
  if (at < text.length) segments.push({ start: at, end: text.length, kind: 'prose' })
  return segments
}

export function segmentsFor(text: string, language: string, path: string): Segment[] {
  if (language === 'markdown') return proseSegments(text, true)
  if (language === 'plaintext') return /\.(txt|text)$/i.test(path) || !/\.[^/]+$/.test(path) ? proseSegments(text, false) : []
  if (language === 'html') return htmlSegments(text)
  const family = FAMILIES[language]
  if (!family) return []
  return codeSegments(text, family === JS ? { ...JS, jsx: /\.(jsx|tsx)$/i.test(path) } : family)
}

const URLISH = /\b(?:https?:\/\/|ftp:\/\/|www\.)[^\s'"`<>)]+|[\w.+-]+@[\w-]+\.[\w.-]+|&[a-z]+;|&#\d+;/gi

type Word = { start: number; end: number; word: string }

export function wordsIn(text: string, segment: Segment, identifiers: Set<string>): Word[] {
  const raw = text.slice(segment.start, segment.end).replace(URLISH, (match) => ' '.repeat(match.length))
  if (segment.kind === 'string' && !/\s/.test(raw.trim()) && !/^[A-Z][a-z]+[.!?]?$/.test(raw.trim())) return []
  const words: Word[] = []
  for (const match of raw.matchAll(/[A-Za-z]+(?:['\u2019][A-Za-z]+)*/g)) {
    const start = segment.start + match.index
    const end = start + match[0].length
    const before = text[start - 1] ?? ''
    const after = text[end] ?? ''
    if (/[\w$@#\\/\-&%]/.test(before) || (before === '.' && !/\s/.test(text[start - 2] ?? ' '))) continue
    if (/[\d_$\\/\-(%]/.test(after) || (after === '.' && /[A-Za-z]/.test(text[end + 1] ?? '')) || (after === ':' && text[end + 1] === '/')) continue
    const token = match[0].replace(/\u2019/g, "'")
    if (identifiers.has(token) || TECH.has(token.toLowerCase())) continue
    const parts = /[a-z][A-Z]/.test(token) ? [...token.matchAll(/[A-Z]?[a-z]+|[A-Z]+(?![a-z])/g)].map((part) => ({ text: part[0], at: part.index })) : [{ text: token, at: 0 }]
    for (const part of parts) {
      if (part.text.length < 3 || part.text === part.text.toUpperCase()) continue
      words.push({ start: start + part.at, end: start + part.at + part.text.length, word: part.text })
    }
  }
  return words
}

export function grammarIn(text: string, segment: Segment): { start: number; end: number; message: string; fixes: string[] }[] {
  const body = text.slice(segment.start, segment.end).replace(URLISH, (match) => ' '.repeat(match.length))
  if (segment.kind === 'string' && !/\s/.test(body.trim())) return []
  const found: { start: number; end: number; message: string; fixes: string[] }[] = []
  const add = (start: number, end: number, message: string, fix: string) => found.push({ start: segment.start + start, end: segment.start + end, message, fixes: [fix] })
  for (const m of body.matchAll(/\b([A-Za-z]+)(\s+)(\1)\b/gi)) {
    if (REPEAT_OK.has(m[1].toLowerCase()) || m[1].length < 2 && m[1].toLowerCase() !== 'a') continue
    const at = m.index + m[1].length
    add(at, at + m[2].length + m[3].length, `Repeated word "${m[1]}".`, '')
  }
  for (const m of body.matchAll(/\b(a|an)(\s+)([A-Za-z]+)\b/gi)) {
    const next = m[3]
    if (next.length < 2 || next === next.toUpperCase() || FUNCTION_WORDS.has(next.toLowerCase())) continue
    const before = body[m.index - 1] ?? ''
    if (before && /[\w'.-]/.test(before)) continue
    const wantsAn = (/^[aeiou]/i.test(next) && !A_SOUND.test(next)) || AN_SOUND.test(next)
    const isAn = m[1].length === 2
    if (wantsAn === isAn) continue
    const fix = wantsAn ? (m[1][0] === 'A' ? 'An' : 'an') : m[1][0] === 'A' ? 'A' : 'a'
    add(m.index, m.index + m[1].length, `Use "${fix.toLowerCase()}" before "${next}".`, fix)
  }
  for (const [pattern, fix] of PHRASES) {
    for (const m of body.matchAll(pattern)) {
      const replacement = fix(m)
      add(m.index, m.index + m[0].length, `Did you mean "${replacement}"?`, replacement)
    }
  }
  if (segment.kind !== 'prose') return found
  for (const m of body.matchAll(/(^|[\s(])(i)(?=[\s,.!?;:]|['\u2019](?:m|ve|ll|d)\b)/g)) {
    const at = m.index + m[1].length
    add(at, at + 1, 'Capitalize "I".', 'I')
  }
  for (const m of body.matchAll(/([A-Za-z.]+)([.!?])(\s+)([a-z][a-z']*)/g)) {
    const prev = m[1].toLowerCase().replace(/\.$/, '')
    if (ABBREVIATIONS.has(prev) || m[1].endsWith('.') || m[1].length === 1 || m[4] === 'i') continue
    const at = m.index + m[1].length + m[2].length + m[3].length
    if (/^[.(_]/.test(body.slice(at + m[4].length))) continue
    add(at, at + m[4].length, 'Start the sentence with a capital letter.', m[4][0].toUpperCase() + m[4].slice(1))
  }
  for (const m of body.matchAll(/([A-Za-z])( +)([,;!?])(?=\s|$)/g)) {
    add(m.index + 1, m.index + 1 + m[2].length, `Remove the space before "${m[3]}".`, '')
  }
  for (const m of body.matchAll(/([a-z]),([A-Za-z]{2,})/g)) {
    add(m.index + 1, m.index + 2, 'Add a space after the comma.', ', ')
  }
  return found
}

let worker: Worker | null = null
let sequence = 0
const pending = new Map<number, (data: { wrong?: string[]; suggestions?: string[]; error?: string }) => void>()
const verdicts = new Map<string, boolean>()
const suggestionCache = new Map<string, Promise<string[]>>()

function call(message: { type: 'check'; words: string[] } | { type: 'suggest'; word: string }) {
  if (!worker) {
    worker = new Worker(new URL('./spell.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (event) => {
      pending.get(event.data.id)?.(event.data)
      pending.delete(event.data.id)
    }
  }
  const id = (sequence += 1)
  return new Promise<{ wrong?: string[]; suggestions?: string[]; error?: string }>((resolve) => {
    pending.set(id, resolve)
    worker!.postMessage({ id, ...message })
  })
}

function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j += 1) rows[0][j] = j
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1)
    }
  }
  return rows[a.length][b.length]
}

const rank = (word: string, options: string[]) => {
  const lower = word.toLowerCase()
  const score = (option: string) => distance(lower, option.toLowerCase()) * 2 + Math.abs(option.length - word.length) + (option[0].toLowerCase() === lower[0] ? 0 : 1) - ([...option.toLowerCase()].sort().join('') === [...lower].sort().join('') ? 2 : 0)
  return options.map((option, index) => ({ option, index, value: score(option) })).sort((a, b) => a.value - b.value || a.index - b.index).map((item) => item.option)
}

function suggest(word: string) {
  let found = suggestionCache.get(word)
  if (!found) {
    found = call({ type: 'suggest', word }).then((data) => rank(word, data.suggestions ?? []).slice(0, 5))
    suggestionCache.set(word, found)
  }
  return found
}

function matchCase(original: string, next: string) {
  if (original === original.toUpperCase()) return next.toUpperCase()
  if (original[0] === original[0].toUpperCase()) return next[0].toUpperCase() + next.slice(1)
  return next
}

const issuesByModel = new Map<string, Issue[]>()
type SpellState = { count: number; enabled: boolean }
let state: SpellState = { count: 0, enabled: true }
const listeners = new Set<() => void>()
let jumpNext: () => void = () => {}

export const spellStore = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  next: () => jumpNext(),
}

function publish(next: SpellState) {
  if (next.count === state.count && next.enabled === state.enabled) return
  state = next
  for (const listener of listeners) listener()
}

export function addToDictionary(word: string) {
  const lower = word.toLowerCase()
  const words = settingsStore.get().userWords
  if (!words.includes(lower)) settingsStore.update({ userWords: [...words, lower].sort() })
}

let providerReady = false

function registerProviders(monaco: Monaco) {
  if (providerReady) return
  providerReady = true
  monaco.editor.registerCommand('playground.spelling.addWord', (_accessor: unknown, word: string) => addToDictionary(word))
  monaco.languages.registerCodeActionProvider(
    '*',
    {
      provideCodeActions: async (model, _range, context) => {
        const actions: MonacoApi.languages.CodeAction[] = []
        const issues = issuesByModel.get(model.uri.toString()) ?? []
        for (const marker of context.markers) {
          if (marker.source !== 'Spelling' && marker.source !== 'Grammar') continue
          const issue = issues.find((item) => item.range.startLineNumber === marker.startLineNumber && item.range.startColumn === marker.startColumn && item.message === marker.message)
          if (!issue) continue
          const fixes = issue.owner === 'spelling' && issue.word ? (await suggest(issue.word)).map((value) => matchCase(issue.word!, value)) : issue.fixes
          fixes.forEach((text, index) => {
            actions.push({
              title: issue.owner === 'spelling' ? `Change to "${text}"` : text ? `Change to "${text}"` : 'Remove it',
              kind: 'quickfix',
              diagnostics: [marker],
              isPreferred: index === 0,
              edit: { edits: [{ resource: model.uri, textEdit: { range: issue.range, text }, versionId: model.getVersionId() }] },
            })
          })
          if (issue.owner === 'spelling' && issue.word) {
            actions.push({
              title: `Add "${issue.word}" to dictionary`,
              kind: 'quickfix',
              diagnostics: [marker],
              command: { id: 'playground.spelling.addWord', title: 'Add to dictionary', arguments: [issue.word] },
            })
          }
        }
        return { actions, dispose() {} }
      },
    },
    { providedCodeActionKinds: ['quickfix'] },
  )
}

const TODO = /\b(TODO|FIXME|HACK|BUG|NOTE|XXX)\b:?/g

export function attachSpellcheck(monaco: Monaco, editor: EditorApi.IStandaloneCodeEditor, pathOf: (model: EditorApi.ITextModel) => string) {
  registerProviders(monaco)
  const todos = editor.createDecorationsCollection()
  let timer = 0
  let run = 0
  let last = settingsStore.get()

  const clear = (model: EditorApi.ITextModel) => {
    monaco.editor.setModelMarkers(model, 'spelling', [])
    monaco.editor.setModelMarkers(model, 'grammar', [])
    issuesByModel.delete(model.uri.toString())
  }

  const check = async () => {
    const model = editor.getModel()
    const settings = settingsStore.get()
    const enabled = settings.spellCheck || settings.grammarCheck
    if (!model || model.isDisposed() || model.uri.scheme !== 'file') {
      todos.clear()
      publish({ count: 0, enabled })
      return
    }
    const ticket = (run += 1)
    const version = model.getVersionId()
    const text = model.getValue()
    const segments = text.length > 300_000 ? [] : segmentsFor(text, model.getLanguageId(), pathOf(model))
    todos.set(
      settings.todoHighlight
        ? segments
            .filter((segment) => segment.kind === 'comment')
            .flatMap((segment) =>
              [...text.slice(segment.start, segment.end).matchAll(TODO)].map((m) => {
                const start = model.getPositionAt(segment.start + m.index)
                const end = model.getPositionAt(segment.start + m.index + m[0].length)
                return { range: new monaco.Range(start.lineNumber, start.column, end.lineNumber, end.column), options: { inlineClassName: `todo-tag todo-${m[1].toLowerCase()}` } }
              }),
            )
        : [],
    )
    if (!enabled) {
      clear(model)
      publish({ count: 0, enabled })
      return
    }
    const issues: Issue[] = []
    const rangeOf = (start: number, end: number): IRange => {
      const from = model.getPositionAt(start)
      const to = model.getPositionAt(end)
      return { startLineNumber: from.lineNumber, startColumn: from.column, endLineNumber: to.lineNumber, endColumn: to.column }
    }
    if (settings.spellCheck) {
      const identifiers = new Set<string>()
      let at = 0
      for (const segment of [...segments, { start: text.length, end: text.length, kind: 'prose' as Kind }]) {
        for (const m of text.slice(at, segment.start).matchAll(/[A-Za-z_$][\w$]*/g)) identifiers.add(m[0])
        at = Math.max(at, segment.end)
      }
      const custom = new Set(settings.userWords)
      const words = segments.flatMap((segment) => wordsIn(text, segment, identifiers)).filter((item) => {
        const lower = item.word.toLowerCase()
        return !TECH.has(lower) && !custom.has(lower)
      })
      const unknown = [...new Set(words.map((item) => item.word))].filter((word) => !verdicts.has(word))
      if (unknown.length) {
        const result = await call({ type: 'check', words: unknown })
        if (result.error) return
        const wrong = new Set(result.wrong)
        for (const word of unknown) verdicts.set(word, !wrong.has(word))
        if (ticket !== run || model.isDisposed() || model.getVersionId() !== version) return
      }
      for (const item of words) {
        if (verdicts.get(item.word) !== false) continue
        issues.push({ owner: 'spelling', range: rangeOf(item.start, item.end), message: `"${item.word}": Unknown word.`, word: item.word, fixes: [] })
      }
    }
    if (settings.grammarCheck) {
      for (const segment of segments) {
        for (const found of grammarIn(text, segment)) issues.push({ owner: 'grammar', range: rangeOf(found.start, found.end), message: found.message, fixes: found.fixes })
      }
    }
    issues.splice(500)
    issuesByModel.set(model.uri.toString(), issues)
    for (const owner of ['spelling', 'grammar'] as const) {
      monaco.editor.setModelMarkers(
        model,
        owner,
        issues
          .filter((issue) => issue.owner === owner)
          .map((issue) => ({ ...issue.range, message: issue.message, severity: monaco.MarkerSeverity.Info, source: owner === 'spelling' ? 'Spelling' : 'Grammar' })),
      )
    }
    publish({ count: issues.length, enabled })
  }

  const schedule = (wait: number = settingsStore.get().errorDelay) => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => void check(), wait)
  }

  jumpNext = () => {
    const model = editor.getModel()
    const issues = model ? issuesByModel.get(model.uri.toString()) ?? [] : []
    if (!model || !issues.length) return
    const position = editor.getPosition()
    const sorted = [...issues].sort((a, b) => a.range.startLineNumber - b.range.startLineNumber || a.range.startColumn - b.range.startColumn)
    const next =
      sorted.find((issue) => position && (issue.range.startLineNumber > position.lineNumber || (issue.range.startLineNumber === position.lineNumber && issue.range.startColumn > position.column))) ?? sorted[0]
    editor.setSelection(next.range)
    editor.revealRangeInCenterIfOutsideViewport(next.range)
    editor.focus()
    editor.trigger('spelling', 'editor.action.quickFix', {})
  }

  const subscriptions = [editor.onDidChangeModelContent(() => schedule()), editor.onDidChangeModel(() => schedule(120))]
  const stopSettings = settingsStore.subscribe(() => {
    const next = settingsStore.get()
    const changed = next.spellCheck !== last.spellCheck || next.grammarCheck !== last.grammarCheck || next.todoHighlight !== last.todoHighlight || next.userWords !== last.userWords
    last = next
    if (!changed) return
    if (!next.spellCheck || !next.grammarCheck) for (const model of monaco.editor.getModels()) if (!next.spellCheck && !next.grammarCheck) clear(model)
    schedule(0)
  })
  schedule(600)

  return () => {
    window.clearTimeout(timer)
    run += 1
    subscriptions.forEach((item) => item.dispose())
    stopSettings()
    todos.clear()
    jumpNext = () => {}
  }
}
