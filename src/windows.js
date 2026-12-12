import { plate } from './art.js'

// Each letter is one connected pane in a known tiling. # holds the botanical medallion.
// Play accepts any tiling. The original arrangement provides a route out of a dead end.
const plans = [
  ['.DDCC.', 'DDCCBB', 'DE##AB', 'EE##AB', 'EEAAAB'],
  ['..FF..', '.BFFE.', 'BBBEED', 'BA##ED', 'AA##DD', 'ACCCCD'],
  ['.CCCC.', 'DCBBAA', 'DDBBBA', 'DE##AA', 'DE##GG', 'EEEFGG', '.FFFF.'],
  ['..EEE..', '.DDFFF.', 'DD###FF', 'BB###HH', 'AB###GH', 'AAACCGH', 'ACCCGGH'],
  ['.FIIIGG.', 'FFIJJGGB', 'FFJJJBBB', 'HHH##CBA', 'HHH##CAA', 'EEDDCCCA', '.EEDDDC.'],
  ['..EEEC..', '.EECCCD.', 'HGGGGCDD', 'HIG##FDD', 'HIG##FFD', 'HIJJBBFF', 'KIIJBBAA', 'KKKJAAAA'],
]

const colours = [
  '#228676',
  '#d28423',
  '#a75c9e',
  '#426eac',
  '#b54e5d',
  '#779139',
  '#be6736',
  '#6b579e',
  '#268fa7',
  '#b33679',
  '#467451',
]

const windows = plans.map((rows) => {
  const map = rows.join(''),
    width = rows[0].length,
    height = rows.length
  const coords = (i) => [i % width, Math.floor(i / width)]
  const indices = (symbol) => [...map].flatMap((v, i) => (v === symbol ? [i] : []))
  const pieces = [...new Set(map.replace(/[.#]/g, ''))].sort().map((letter) => {
    const indicesForPane = indices(letter)
    const points = indicesForPane.map(coords)
    const score = ([x, y]) => points.reduce((n, [u, v]) => n + Math.abs(x - u) + Math.abs(y - v), 0)
    const [cx, cy] = [...points].sort((a, b) => score(a) - score(b))[0]
    const turns = [points.map(([x, y]) => [x - cx, y - cy])]
    for (let r = 1; r < 4; r++) turns.push(turns[r - 1].map(([x, y]) => [-y, x]))
    return { letter, turns, home: cy * width + cx }
  })
  const slots = indices('#')
  return { map, width, height, pieces, centre: coords(slots[0]), span: Math.sqrt(slots.length) }
})

function footprint(level, index, { spot, turn }) {
  const { width, height, pieces, map } = level
  if (!Number.isInteger(spot) || spot < 0 || spot >= map.length) return []
  const cells = []
  for (const [dx, dy] of pieces[index].turns[turn]) {
    const x = (spot % width) + dx,
      y = Math.floor(spot / width) + dy
    if (x < 0 || y < 0 || x >= width || y >= height || '.#'.includes(map[y * width + x])) return []
    cells.push(y * width + x)
  }
  return cells
}

function owners(level, state) {
  const result = []
  state.forEach((pane, i) => {
    for (const pos of footprint(level, i, pane)) result[pos] = i
  })
  return result
}

export function restoreWindow(chapter, saved) {
  const level = windows[chapter],
    busy = new Set()
  return level.pieces.map((_, i) => {
    const pane = saved?.[i]
    const turn =
      Number.isInteger(pane?.turn) && pane.turn >= 0 && pane.turn < 4
        ? pane.turn
        : (i * 3 + chapter + 1) % 4
    const cells = footprint(level, i, { spot: pane?.spot, turn })
    if (!cells.length || cells.some((c) => busy.has(c))) return { spot: -1, turn }
    for (const c of cells) busy.add(c)
    return { spot: pane.spot, turn }
  })
}

export function windowSolved(chapter, saved) {
  return restoreWindow(chapter, saved).every((p) => p.spot !== -1)
}

// Invalid placements are no-ops. Always replace the moved pane so earlier snapshots stay valid.
export function fitPane(chapter, state, i, spot, turn) {
  if (!state[i] || !Number.isInteger(turn) || turn < 0 || turn > 3) return state
  if (spot !== -1) {
    const slots = footprint(windows[chapter], i, { spot, turn })
    const taken = owners(windows[chapter], state)
    if (!slots.length || slots.some((c) => taken[c] != null && taken[c] !== i)) return state
  }
  return state.map((p, j) => (j === i ? { spot, turn } : p))
}

export function windowHint(chapter, state, selected) {
  const level = windows[chapter],
    taken = owners(level, state)
  // Prefer a placement leaving every other pane alone. If the original layout is
  // blocked, lift a conflicting pane first. Never move a pane already at home.
  let blocker
  const indices = state.map((_, i) => i).sort((a, b) => Number(b === selected) - Number(a === selected))
  for (const i of indices) {
    if (state[i].spot !== -1) continue
    const move = { i, spot: level.pieces[i].home, turn: 0 }
    const occupied = footprint(level, i, move).find((cell) => taken[cell] != null)
    if (occupied == null) return move
    blocker ??= taken[occupied]
  }
  if (blocker != null) return { i: blocker, spot: -1, turn: state[blocker].turn }
}

function miniature(points) {
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1])
  const left = Math.min(...xs),
    top = Math.min(...ys)
  const cols = Math.max(...xs) - left + 1,
    rows = Math.max(...ys) - top + 1
  return `<span class="wg-mini" style="width:${cols * 23}%;aspect-ratio:${cols}/${rows};grid-template-columns:repeat(${cols},1fr)">${points
    .map(
      ([x, y]) =>
        `<span class="wg-glass" style="grid-column:${x - left + 1};grid-row:${y - top + 1}">${x === 0 && y === 0 ? '<i></i>' : ''}</span>`
    )
    .join('')}</span>`
}

export function mountWindow(element, chapter, savedState, onChange) {
  const level = windows[chapter],
    { pieces, width, height, map, centre, span } = level
  const root = document.createElement('div')
  root.className = 'wg'
  element.replaceChildren(root)
  let state = restoreWindow(chapter, savedState),
    selected = state.findIndex((p) => p.spot < 0),
    hint
  const name = (i) => pieces[i].letter
  const tint = (i) => colours[(i + chapter * 3) % colours.length]
  const report = (text) => {
    root.querySelector('.wg-message').textContent = text
  }
  const instructions =
    'Choose a pane, turn it, then tap where its gold stud belongs. Tap placed glass to lift it.'

  function render(message) {
    const active = root.contains(document.activeElement) ? document.activeElement.dataset.wg : null
    const taken = owners(level, state),
      count = state.filter((p) => p.spot >= 0).length
    const done = count === pieces.length
    const commands = [
      ['rotate', '↻ Turn'],
      ['hint', 'Hint'],
      ['reset', 'Reset'],
    ]
    const cells = [...map]
      .map((symbol, pos) => {
        if ('.#'.includes(symbol)) return ''
        const i = taken[pos],
          row = Math.floor(pos / width) + 1,
          col = (pos % width) + 1
        const label = i == null ? 'Place here' : 'Lift pane ' + name(i)
        return `<button type="button" class="wg-cell ${i == null ? '' : 'wg-glass'}" data-wg="cell-${pos}"
        ${done ? 'disabled' : ''} aria-label="${label}, row ${row}, column ${col}"
        style="grid-column:${col};grid-row:${row};--glass:${i == null ? 'transparent' : tint(i)}"></button>`
      })
      .join('')
    root.innerHTML = `
      <div class="wg-layout ${done ? 'wg-done' : ''}">
        <div class="wg-board" style="--cols:${width};--rows:${height}">
          ${cells}
          <div class="wg-centre" style="grid-column:${centre[0] + 1}/span ${span};grid-row:${centre[1] + 1}/span ${span}">
            ${plate(chapter * 3 + (chapter === 5 ? 2 : 0))}
          </div>
        </div>
        ${
          done
            ? ''
            : `<div class="wg-tools">
          <div class="wg-label">Glass panes · ${count} / ${pieces.length}</div>
          <div class="wg-tray">${pieces
            .map(
              ({ turns }, i) =>
                `<button type="button" data-wg="pick-${i}" style="--glass:${tint(i)}" aria-pressed="${i === selected}" aria-label="Pane ${name(i)}" ${state[i].spot >= 0 ? 'disabled' : ''}>
              ${miniature(turns[state[i].turn])}
            </button>`
            )
            .join('')}
          </div>
          <div class="wg-actions">${commands.map(([cmd, label]) => `<button type="button" data-wg="${cmd}">${label}</button>`).join('')}</div>
        </div>`
        }
      </div>
      <div class="wg-message" role="status"></div>`
    report(done ? 'Every pane is in place.' : message || instructions)
    if (active) root.querySelector('[data-wg="' + active + '"]')?.focus({ preventScroll: true })
    if (hint) showHint()
  }

  function change(next, message) {
    state = next
    render(message)
    onChange(state, selected < 0)
  }
  function clearPreview() {
    for (const cell of root.querySelectorAll('.wg-preview,.wg-stud,.wg-bad')) {
      cell.classList.remove('wg-preview', 'wg-stud', 'wg-bad')
    }
  }
  const cellAt = (pos) => root.querySelector('[data-wg="cell-' + pos + '"]')
  function preview(pos) {
    const next = fitPane(chapter, state, selected, pos, state[selected].turn)
    if (next === state) return cellAt(pos).classList.add('wg-bad')
    for (const slot of footprint(level, selected, next[selected])) {
      const button = cellAt(slot)
      button.style.setProperty('--glass', tint(selected))
      button.classList.add('wg-preview')
    }
    cellAt(pos).classList.add('wg-stud')
  }
  function showHint() {
    if (hint.spot >= 0) preview(hint.spot)
    else for (const pos of footprint(level, hint.i, state[hint.i])) cellAt(pos).classList.add('wg-bad')
  }
  root.addEventListener('pointerover', (event) => {
    const key = event.target.closest('[data-wg]')?.dataset.wg
    if (hint || selected < 0 || event.pointerType === 'touch') return
    clearPreview()
    if (key?.startsWith('cell-') && !event.target.closest('.wg-glass')) preview(Number(key.slice(5)))
  })
  root.addEventListener('pointerleave', () => {
    if (!hint) clearPreview()
  })
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-wg]')
    if (!button || button.disabled || selected < 0) return
    const [action, value] = button.dataset.wg.split('-'),
      pos = Number(value)
    hint = null
    clearPreview()
    if (action === 'pick') {
      selected = pos
      render()
    } else if (action === 'rotate') {
      change(fitPane(chapter, state, selected, -1, (state[selected].turn + 1) % 4))
    } else if (action === 'reset') {
      selected = 0
      change(restoreWindow(chapter))
    } else if (action === 'hint') {
      hint = windowHint(chapter, state, selected)
      if (hint.spot < 0) render('Lift the outlined pane to make room for another piece.')
      else {
        selected = hint.i
        change(
          fitPane(chapter, state, selected, -1, hint.turn),
          'The pane is turned for you. Tap the gold stud on the window.'
        )
      }
    } else if (action === 'cell') {
      const index = owners(level, state)[pos]
      if (index != null) {
        selected = index
        change(fitPane(chapter, state, index, -1, state[index].turn))
      } else {
        const next = fitPane(chapter, state, selected, pos, state[selected].turn)
        if (next === state) return report('That pane crosses the frame or another pane. Try turning it.')
        selected = next.findIndex((p) => p.spot < 0)
        change(next)
      }
    }
  })
  render()
}

// Bridge the solved puzzle to the hanging glass panel in the 3D room.
export function glazing(ch, saved) {
  const level = windows[ch],
    state = restoreWindow(ch, saved),
    taken = owners(level, state)
  return {
    width: level.width,
    height: level.height,
    cells: [...level.map].map((symbol, i) =>
      symbol === '.' ? null : symbol === '#' ? '#fff4c9' : colours[taken[i]]
    ),
  }
}
