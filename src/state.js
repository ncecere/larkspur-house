import { blank, resolved, validMemory } from './memories.js'
import { restoreWindow, windowSolved } from './windows.js'
import { plants, chapters } from './story.js'
import { initial, gateCode } from './puzzles.js'
export const newSave = () => ({
  version: 1,
  chapter: 0,
  room: 1,
  unlocked: 0,
  seeds: [],
  clues: [],
  grown: [],
  work: {},
  locks: {},
  memories: {},
  windows: {},
  restored: [],
  started: false,
})
export const specimens = (ch) => plants.slice(ch * 3, ch * 3 + 3)
export const ready = (s, ch) => specimens(ch).every((p) => s.grown.includes(p.id))
export const values = (s, p) => s.work[p.id] ?? p.controls.map(initial)
export function collect(s, kind, id) {
  const plant = plants[kind === 'clue' ? Math.floor(id / 3) : id]
  if (!plant || plant.chapter !== s.chapter || !['seed', 'clue'].includes(kind)) return false
  const list = kind === 'seed' ? s.seeds : s.clues
  if (!list.includes(id)) list.push(id)
  return true
}
export function grow(s, p) {
  if (!s.seeds.includes(p.id) || p.chapter !== s.chapter || s.grown.includes(p.id)) return false
  if (!p.controls.every((c, i) => values(s, p)[i] === c.solution)) return false
  s.grown.push(p.id)
  return true
}
export function openDrawer(s) {
  if (s.unlocked !== s.chapter || !ready(s, s.chapter) || s.locks[s.chapter] !== gateCode(s.chapter))
    return false
  s.memories[s.chapter] ??= blank(s.chapter)
  return true
}
export function unlock(s) {
  if (!openDrawer(s) || !resolved(s.chapter, s.memories[s.chapter])) return false
  s.unlocked++
  return true
}
function valid(c, v) {
  if (typeof v !== 'string') return false
  switch (c.type) {
    case 'dial':
      return c.options.includes(v)
    case 'route':
      return /^[0-8]*$/.test(v) && v.length <= c.solution.length
    case 'song':
      return (
        /^\d*$/.test(v) && v.length <= c.solution.length && [...v].every((i) => +i < c.options.length)
      )
    case 'mix':
      return /^\d+$/.test(v) && v.length === c.solution.length
    case 'grid':
      return /^[01]{9}$/.test(v)
    case 'gear':
      return /^[0-4]{4}$/.test(v)
  }
}
export function restore(raw) {
  const s = newSave()
  if (!raw || raw.version !== 1) return s
  const ids = (arr, n) =>
    Array.isArray(arr) ? [...new Set(arr.filter((x) => Number.isInteger(x) && x >= 0 && x < n))] : []
  s.seeds = ids(raw.seeds, plants.length)
  s.grown = ids(raw.grown, plants.length).filter((i) => s.seeds.includes(i))
  s.clues = ids(raw.clues, plants.length * 3)
  while (s.unlocked < chapters.length && s.unlocked < raw.unlocked && ready(s, s.unlocked)) s.unlocked++
  if (
    Number.isInteger(raw.chapter) &&
    raw.chapter >= 0 &&
    raw.chapter <= s.unlocked &&
    chapters[raw.chapter]
  )
    s.chapter = raw.chapter
  if ([0, 1, 2, 3].includes(raw.room)) s.room = raw.room
  s.started = raw.started === true
  for (const p of plants) {
    const val = raw.work?.[p.id]
    if (
      Array.isArray(val) &&
      val.length === p.controls.length &&
      p.controls.every((c, i) => valid(c, val[i]))
    )
      s.work[p.id] = val
  }
  for (const { id } of chapters) {
    const code = raw.locks?.[id]
    if (typeof code === 'string' && /^\d{3}$/.test(code)) s.locks[id] = code
    if (validMemory(id, raw.memories?.[id]) && s.locks[id] === gateCode(id) && ready(s, id))
      s.memories[id] = raw.memories[id]
    if (raw.windows?.[id]) s.windows[id] = restoreWindow(id, raw.windows[id])
    if (windowSolved(id, s.windows[id])) s.restored.push(id)
  }

  return s
}
