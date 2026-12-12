import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newSave, restore, collect, ready, grow, unlock, specimens } from '../src/state.js'
import { plants, chapters } from '../src/story.js'
import { gateCode } from '../src/puzzles.js'

test('a fresh garden can reach the ending, resuming at every lock', () => {
  let s = newSave()
  s.started = true
  for (const { id } of chapters) {
    s.chapter = id
    s.locks[id] = gateCode(id)
    assert.equal(unlock(s), false)
    for (const p of specimens(id)) {
      assert.equal(grow(s, p), false)
      for (const clue of p.clues) collect(s, 'clue', clue.id)
      collect(s, 'seed', p.id)
      collect(s, 'seed', p.id)
      assert.equal(grow(s, p), false)
      s.work[p.id] = p.controls.map((c) => c.solution)
      assert.ok(grow(s, p))
      assert.equal(grow(s, p), false)
    }
    assert.ok(ready(s, id))
    s.locks[id] = '000'
    assert.equal(unlock(s), false)
    s.locks[id] = gateCode(id)
    assert.equal(unlock(s), false)
    s.memories[id] = ['10100010', '24130', 'c8456ab73', '0100000110000010', '0101', '1000110101'][id]
    assert.ok(unlock(s))
    assert.equal(unlock(s), false)
    const next = restore(JSON.parse(JSON.stringify(s)))
    assert.deepEqual(next, s)
    s = next
  }
  assert.equal(s.grown.length, 18)
  assert.equal(s.seeds.length, 18)
  assert.equal(s.clues.length, 54)
  assert.equal(s.unlocked, 6)
})

test('corrupt saves cannot unlock unearned chapters or inject invalid controls', () => {
  const bad = {
    version: 1,
    seeds: [0, 0, 1, -1, null, '2'],
    grown: [0, 10, 900],
    work: { 0: ['', 'Bad', 1] },
    chapter: 9,
    unlocked: 100,
    locks: { 0: 'oops' },
  }
  const s = restore(bad)
  assert.deepEqual(s.seeds, [0, 1])
  assert.deepEqual(s.grown, [0])
  assert.deepEqual(s.work, {})
  assert.deepEqual(s.locks, {})
  assert.equal(s.chapter, 0)
  assert.equal(s.unlocked, 0)
  assert.deepEqual(restore(null), newSave())
})

test('random discoveries survive reloads without duplicates or future clues', () => {
  let s = newSave(),
    seed = 443
  for (let i = 0; i < 2500; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const name = seed % 2 ? 'seed' : 'clue',
      n = (seed >>> 8) % 65
    collect(s, name, n)
    if (i % 11 === 0) s = restore(s)
    assert.equal(s.seeds.length, new Set(s.seeds).size)
    assert.equal(s.clues.length, new Set(s.clues).size)
    assert(s.seeds.every((id) => plants[id].chapter === s.chapter))
    assert(s.clues.every((id) => id < 9))
    assert(!unlock(s))
  }
})
