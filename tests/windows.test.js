import test from 'node:test'
import assert from 'node:assert/strict'
import { restoreWindow, fitPane, windowHint, windowSolved } from '../src/windows.js'

function followHints(chapter, start) {
  let state = start
  const limit = state.length * 2
  for (let step = 0; step < limit && !windowSolved(chapter, state); step++) {
    const { i, spot, turn } = windowHint(chapter, state)
    const next = fitPane(chapter, state, i, spot, turn)
    assert.notEqual(next, state)
    state = next
  }
  assert.equal(windowSolved(chapter, state), true)
  assert.equal(windowHint(chapter, state), undefined)
  return state
}

for (let ch = 0; ch < 6; ch++) {
  test('Window ' + (ch + 1) + ' can be restored and saved', () => {
    const blank = restoreWindow(ch)
    assert.equal(windowSolved(ch, blank), false)
    const finished = followHints(ch, blank)
    assert.deepEqual(restoreWindow(ch, JSON.parse(JSON.stringify(finished))), finished)
    assert.equal(fitPane(ch, finished, 0, finished[1].spot, 0), finished)
    assert.equal(fitPane(ch, finished, 0, 500, 0), finished)
    assert.equal(
      windowSolved(
        ch,
        finished.map(() => ({ spot: 1, turn: 0 }))
      ),
      false
    )
    assert.equal(windowSolved(ch, [{ spot: null }, null, { spot: -1, turn: Infinity }]), false)
  })

  test('Window ' + (ch + 1) + ' hints recover even from off-pattern placements', () => {
    let seed = 11 + ch
    const pick = (n) => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) >>> 8) % n
    for (let trial = 0; trial < 25; trial++) {
      let state = restoreWindow(ch)
      for (let j = 0; j < 100; j++) {
        state = fitPane(ch, state, pick(state.length), pick(64), pick(4))
      }
      assert.deepEqual(state, restoreWindow(ch, state))
      followHints(ch, state)
    }
  })
}
