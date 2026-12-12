import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chapters, plants } from '../src/story.js'
import { adjust, answerText, gateCode, initial } from '../src/puzzles.js'

import { walkthrough } from './walkthrough.js'

function play(control, steps) {
  let state = initial(control)
  if (['grid', 'route', 'song'].includes(control.type)) {
    for (const button of steps) state = adjust(control, state, Number(button) - 1)
  } else {
    Array.from(steps, Number).forEach((n, i) => {
      for (let j = 0; j < n; j++) state = adjust(control, state, i)
    })
  }
  return state
}

for (const plant of plants) {
  test(plant.name + ' can bloom from reset following its clues', () => {
    const steps = walkthrough[plant.id]
    assert.equal(steps.length, plant.controls.length)
    plant.controls.forEach((control, index) => {
      assert.equal(play(control, steps[index]), control.solution, control.name)
      const revealed = answerText(control)
      assert.ok(revealed && !/undefined|NaN/.test(revealed))
      if (control.type === 'grid') {
        const buttons = revealed.split('Press ')[1].match(/\d/g).join('')
        assert.equal(play(control, buttons), control.solution)
      }
    })
  })
}

test('every room has a station, a seed packet and one clue per plant', () => {
  assert.equal(plants.length, walkthrough.length)
  assert.equal(chapters.length, 6)
  for (const chapter of chapters) {
    const three = plants.filter((p) => p.chapter === chapter.id)
    assert.deepEqual(three.map((p) => p.room).sort(), [0, 1, 2])
    assert.deepEqual(three.map((p) => p.seedRoom).sort(), [0, 1, 2])
    for (const p of three) {
      assert.deepEqual(p.clues.map((c) => c.room).sort(), [0, 1, 2])
      for (const clue of p.clues) assert.ok(clue.title && clue.body)
    }
  }
  const ids = plants.flatMap((p) => p.clues.map((c) => c.id))
  assert.deepEqual(
    ids,
    Array.from({ length: 54 }, (_, i) => i)
  )
})

test('all six chest inscriptions specify an unambiguous three-digit code', () => {
  const orderBy = ['height', 'hour', 'hour', 'leaves', 'height', 'hour']
  const codes = ['864', '264', '653', '946', '462', '129']
  for (const [index, code] of codes.entries()) {
    const three = plants.filter((p) => p.chapter === index)
    assert.equal(new Set(three.map((p) => p[orderBy[index]])).size, 3)
    assert.equal(gateCode(index), code)
  }
})

test('neighbour switches never wrap to the next row or cross a diagonal', () => {
  const board = { type: 'grid' }
  assert.equal(adjust(board, initial(board), 2), '011001000')
  assert.equal(adjust(board, initial(board), 4), '010111010')
  const path = { type: 'route', solution: '210' }
  for (const invalid of [2, 3, 4, 6, 8, -1, 9]) assert.equal(adjust(path, '2', invalid), '2')
  assert.equal(adjust(path, '21', 2), '21')
  assert.equal(adjust(path, '210', 3), '210')
  assert.equal(adjust(path, '21', 0), '210')
})

test('all 512 lighting configurations can be reached without repeats', () => {
  const board = { type: 'grid' }
  let reachable = [initial(board)]
  for (let button = 0; button < 9; button++) {
    reachable = reachable.concat(reachable.map((s) => adjust(board, s, button)))
  }
  assert.equal(new Set(reachable).size, 512)
})

test('turning any wheel back or tapping a shutter twice restores its state', () => {
  let seed = 194
  const pick = (n) => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 8) % n
  for (const control of plants.flatMap((p) => p.controls)) {
    if (control.type === 'route' || control.type === 'song') continue
    let state = initial(control)
    for (let n = 0; n < 250; n++) {
      const index = control.type === 'dial' ? 0 : pick(state.length)
      const delta = pick(2) ? 1 : -1
      const next = adjust(control, state, index, delta)
      assert.equal(adjust(control, next, index, -delta), state)
      if (control.type === 'dial') assert.ok(control.options.includes(next))
      else assert.match(next, { grid: /^[01]{9}$/, gear: /^[0-4]{4}$/, mix: /^\d{3}$/ }[control.type])
      state = next
    }
  }
})
