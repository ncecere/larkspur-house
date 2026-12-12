import { test } from 'node:test'
import assert from 'node:assert/strict'
import { memories, blank, revise, beam, margins, resolved, validMemory } from '../src/memories.js'
import { newSave, restore, openDrawer, unlock } from '../src/state.js'
import { gateCode } from '../src/puzzles.js'
import { plants } from '../src/story.js'
test('the dates and five pairs of flashes retell the story in chronological order', () => {
  assert.equal(margins.length, plants.length)
  assert.deepEqual(
    memories
      .slice(0, 5)
      .sort((a, b) => a.year - b.year)
      .map((m) => m.token),
    ['Violet', 'Thread', 'Pear', 'Glass', 'Key']
  )
  assert.ok(resolved(5, '1000110101'))
  assert.ok(!resolved(5, '0110001101'))
})
test('each story puzzle starts unsolved, accepts only valid progress and can resume mid-move', () => {
  for (let i = 0; i < 6; i++) {
    assert.equal(resolved(i, blank(i)), false)
    for (const val of [false, null, undefined, '-1', 'abcd!', '0'.repeat(30), {}])
      assert.equal(validMemory(i, val), false)
  }
  const s = newSave()
  s.grown = [0, 1, 2]
  s.seeds = [0, 1, 2]
  s.locks[0] = gateCode(0)
  assert.ok(openDrawer(s))
  s.memories[0] = revise(0, s.memories[0], 6)
  const loaded = restore(JSON.parse(JSON.stringify(s)))
  assert.equal(loaded.memories[0], '00000010')
  assert.ok(!unlock(loaded))
  for (const n of [0, 2]) loaded.memories[0] = revise(0, loaded.memories[0], n)
  assert.ok(unlock(loaded))
  delete loaded.memories
  assert.equal(restore(loaded).unlocked, 1)
})
test('all four mirrors must direct the beam through both lenses before it reaches the star', () => {
  const answers = Array.from({ length: 16 }, (_, i) => i.toString(2).padStart(4, '0')).filter(
    (s) => beam(s).solved
  )
  assert.deepEqual(answers, ['0101'])
})
test('the buoy route cannot cross the reef or skip a square', () => {
  assert.equal(revise(2, 'c', 13), 'c')
  assert.equal(revise(2, 'c', 4), 'c')
  assert.equal(revise(2, 'c8', 12), 'c8')
  assert.ok(resolved(2, 'c8456ab73'))
})
test('orchard constraints have a unique placement', () => {
  const solutions = []
  for (let code = 0; code < 256; code++) {
    const cols = Array.from({ length: 4 }, (_, row) => (code >> (row * 2)) & 3)
    if (
      new Set(cols).size < 4 ||
      cols[3] <= cols[0] ||
      cols.some((c, i) => i > 0 && Math.abs(c - cols[i - 1]) < 2)
    )
      continue
    let v = blank(3)
    cols.forEach((c, row) => {
      v = revise(3, v, c + 4 * row)
    })
    if ([...v].filter((x) => x === '1').length === 4) solutions.push(v)
  }
  assert.equal(solutions.length, 1)
  assert.ok(resolved(3, solutions[0]))
})
