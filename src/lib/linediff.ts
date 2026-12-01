export type Op = { kind: 'eq' | 'del' | 'ins'; a: number; b: number }
export type Hunk = { kind: 'added' | 'modified' | 'deleted'; start: number; end: number; removed: string[] }

const split = (text: string) => (text === '' ? [] : text.split(/\r?\n/))

/** Myers line diff. Ops index into the old (a) and new (b) line arrays. Falls back to a whole-file replace when the edit distance is huge. */
export function diffLines(older: string, newer: string, limit = 4000): Op[] {
  const a = split(older)
  const b = split(newer)
  let head = 0
  while (head < a.length && head < b.length && a[head] === b[head]) head += 1
  let tail = 0
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail += 1
  const ops: Op[] = []
  for (let i = 0; i < head; i += 1) ops.push({ kind: 'eq', a: i, b: i })
  ops.push(...middle(a.slice(head, a.length - tail), b.slice(head, b.length - tail), head, limit))
  for (let i = 0; i < tail; i += 1) ops.push({ kind: 'eq', a: a.length - tail + i, b: b.length - tail + i })
  return ops
}

function middle(a: string[], b: string[], offset: number, limit: number): Op[] {
  const n = a.length
  const m = b.length
  const replace = () => [...a.map((_, i) => ({ kind: 'del' as const, a: offset + i, b: offset })), ...b.map((_, j) => ({ kind: 'ins' as const, a: offset + n, b: offset + j }))]
  if (!n || !m) return replace()
  const max = Math.min(n + m, limit)
  const v = new Int32Array(2 * max + 2)
  const trace: Int32Array[] = []
  let found = -1
  for (let d = 0; d <= max && found < 0; d += 1) {
    trace.push(v.slice())
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[max + k - 1] < v[max + k + 1]) ? v[max + k + 1] : v[max + k - 1] + 1
      let y = x - k
      while (x < n && y < m && a[x] === b[y]) {
        x += 1
        y += 1
      }
      v[max + k] = x
      if (x >= n && y >= m) {
        found = d
        break
      }
    }
  }
  if (found < 0) return replace()
  const ops: Op[] = []
  let x = n
  let y = m
  for (let d = found; d > 0; d -= 1) {
    const prev = trace[d]
    const k = x - y
    const down = k === -d || (k !== d && prev[max + k - 1] < prev[max + k + 1])
    const pk = down ? k + 1 : k - 1
    const px = prev[max + pk]
    const py = px - pk
    while (x > px && y > py) {
      x -= 1
      y -= 1
      ops.push({ kind: 'eq', a: offset + x, b: offset + y })
    }
    if (down) {
      y -= 1
      ops.push({ kind: 'ins', a: offset + x, b: offset + y })
    } else {
      x -= 1
      ops.push({ kind: 'del', a: offset + x, b: offset + y })
    }
  }
  while (x > 0 && y > 0) {
    x -= 1
    y -= 1
    ops.push({ kind: 'eq', a: offset + x, b: offset + y })
  }
  return ops.reverse()
}

/** Groups a diff into VS Code style gutter hunks. Lines are 1-based in the new text; a deleted hunk sits after `start`. */
export function hunks(older: string, newer: string): Hunk[] {
  const ops = diffLines(older, newer)
  const oldLines = split(older)
  const out: Hunk[] = []
  let i = 0
  while (i < ops.length) {
    if (ops[i].kind === 'eq') {
      i += 1
      continue
    }
    const removed: string[] = []
    let added = 0
    const at = ops[i].b
    while (i < ops.length && ops[i].kind !== 'eq') {
      if (ops[i].kind === 'del') removed.push(oldLines[ops[i].a])
      else added += 1
      i += 1
    }
    if (!added) out.push({ kind: 'deleted', start: Math.max(at, 1), end: Math.max(at, 1), removed })
    else out.push({ kind: removed.length ? 'modified' : 'added', start: at + 1, end: at + added, removed })
  }
  return out
}

export function countChanges(older: string, newer: string) {
  let added = 0
  let removed = 0
  for (const op of diffLines(older, newer)) {
    if (op.kind === 'ins') added += 1
    else if (op.kind === 'del') removed += 1
  }
  return { added, removed }
}

/** Unified diff text (like `git diff`) with 3 lines of context. */
export function unified(path: string, older: string | undefined, newer: string | undefined): string[] {
  const ops = diffLines(older ?? '', newer ?? '')
  const a = split(older ?? '')
  const b = split(newer ?? '')
  const out = [`diff --git a/${path} b/${path}`]
  if (older == null) out.push('new file mode 100644')
  if (newer == null) out.push('deleted file mode 100644')
  out.push(older == null ? '--- /dev/null' : `--- a/${path}`, newer == null ? '+++ /dev/null' : `+++ b/${path}`)
  const changed = ops.map((op, index) => (op.kind !== 'eq' ? index : -1)).filter((index) => index >= 0)
  let cursor = 0
  while (cursor < changed.length) {
    let first = changed[cursor]
    let last = first
    while (cursor + 1 < changed.length && changed[cursor + 1] - last <= 7) last = changed[++cursor]
    cursor += 1
    const from = Math.max(0, first - 3)
    const to = Math.min(ops.length - 1, last + 3)
    const slice = ops.slice(from, to + 1)
    const aStart = slice.find((op) => op.kind !== 'ins')?.a ?? slice[0].a
    const bStart = slice.find((op) => op.kind !== 'del')?.b ?? slice[0].b
    const aCount = slice.filter((op) => op.kind !== 'ins').length
    const bCount = slice.filter((op) => op.kind !== 'del').length
    out.push(`@@ -${aCount ? aStart + 1 : aStart},${aCount} +${bCount ? bStart + 1 : bStart},${bCount} @@`)
    for (const op of slice) out.push(op.kind === 'eq' ? ` ${a[op.a]}` : op.kind === 'del' ? `-${a[op.a]}` : `+${b[op.b]}`)
  }
  return out
}
