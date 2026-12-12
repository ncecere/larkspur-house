import { plants } from './story.js'

export function initial(control) {
  switch (control.type) {
    case 'dial':
      return control.options[0]
    case 'mix':
      return '0'.repeat(control.options.length)
    case 'grid':
      return '000000000'
    case 'gear':
      return '0000'
    case 'route':
    case 'song':
      return ''
    default:
      throw new Error('Unknown instrument ' + control.type)
  }
}

const wrap = (n, size) => ((n % size) + size) % size
const adjacent = (a, b) =>
  Math.abs((a % 3) - (b % 3)) + Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) === 1

export function adjust(control, current, index, delta = 1) {
  const { type, options, solution } = control
  if (!Number.isInteger(delta)) return current
  if (type === 'dial') return options[wrap(options.indexOf(current) + delta, options.length)]
  if (!Number.isInteger(index) || index < 0) return current
  if (type === 'song') {
    return current.length < solution.length && index < options.length ? current + index : current
  }
  if (type === 'route') {
    if (index > 8 || current.length >= solution.length || current.includes(index)) return current
    return !current || adjacent(Number(current.at(-1)), index) ? current + index : current
  }
  if (index >= current.length) return current
  return [...current]
    .map((value, position) => {
      if (type === 'grid' && (position === index || adjacent(position, index))) return 1 - Number(value)
      if (type === 'gear' && (position === index || position === index + 1))
        return wrap(Number(value) + delta, 5)
      if (type === 'mix' && position === index) return wrap(Number(value) + delta, 10)
      return value
    })
    .join('')
}

// Each switch is its own inverse. The 3 × 3 board has exactly 512 subsets of switches.
function gridPresses(control) {
  for (let mask = 0; mask < 512; mask++) {
    let current = initial(control)
    const presses = []
    for (let i = 0; i < 9; i++) {
      if (mask & (1 << i)) {
        current = adjust(control, current, i)
        presses.push(i + 1)
      }
    }
    if (current === control.solution) return presses
  }
  throw new Error('Unreachable lamp pattern for ' + control.name)
}

export function answerText(control) {
  const { type, options, solution } = control
  const digits = [...solution].map(Number)
  switch (type) {
    case 'dial':
      return solution
    case 'song':
      return digits.map((i) => options[i]).join(' → ')
    case 'mix':
      return digits.map((n, i) => n + ' ' + options[i]).join(', ')
    case 'gear':
      return 'Set left to right to ' + digits.join(' · ') + '.'
    case 'route':
      return (
        'Counting from 1 at top left across each row, visit ' +
        digits.map((i) => i + 1).join(' → ') +
        '.'
      )
    case 'grid':
      return (
        'From all dark, count from 1 at top left across each row. Press ' +
        gridPresses(control).join(', ') +
        '.'
      )
  }
}

// Each lock's rule is engraved in its chapter. Derive the code from the actual journal stats.
const locks = [
  [(a, b) => a.height - b.height, (p) => p.hour],
  [(a, b) => a.hour - b.hour, (p) => Math.floor(p.height / 10)],
  [(a, b) => b.hour - a.hour, (p) => p.leaves],
  [(a, b) => a.leaves - b.leaves, (p) => p.hour + 1],
  [(a, b) => b.height - a.height, (p) => p.hour - p.leaves],
  [(a, b) => a.hour - b.hour, (p) => (Math.floor(p.height / 10) + p.leaves) % 10],
]

export function gateCode(chapterIndex) {
  const [order, digit] = locks[chapterIndex]
  return plants
    .filter((p) => p.chapter === chapterIndex)
    .sort(order)
    .map(digit)
    .join('')
}
