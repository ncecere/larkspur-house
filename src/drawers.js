import { memories, blank, rooms, dances, chart, mirrors, beam, flashText } from './memories.js'
import { btn, heading } from './interface.js'
import { icon } from './art.js'

function puzzle(ch, v, selection) {
  const grid = (size, render) => Array.from({ length: size }, (_, i) => render(i)).join('')
  const key = (i, content, active = false, disabled = false) =>
    btn('piece:' + i, content, active ? 'lit' : '', disabled ? 'disabled' : '')
  if (ch === 0)
    return (
      '<div class="model">' +
      rooms.map((name, i) => key(i, '<i></i>' + name, v[i] === '1')).join('') +
      '</div>'
    )
  if (ch === 1)
    return (
      '<div class="dance">' +
      [...v]
        .map((n, i) =>
          key(i, '<span>' + String(i + 1).padStart(2, '0') + '</span>' + dances[n], i === selection)
        )
        .join('') +
      '</div>'
    )
  if (ch === 2)
    return (
      '<div class="crossing">' +
      chart
        .map((name, i) => {
          const n = v.indexOf(i.toString(16))
          return key(
            i,
            (n >= 0 ? '<b>' + (n + 1) + '</b>' : '') + (name || '﹏'),
            n >= 0,
            name === 'Rock'
          )
        })
        .join('') +
      '</div>'
    )
  if (ch === 3)
    return (
      '<div class="orchard">' +
      grid(16, (i) =>
        key(
          i,
          [0, 6, 9].includes(i) ? '◆' : v[i] === '1' ? icon('leaf') : '·',
          v[i] === '1',
          [0, 6, 9].includes(i)
        )
      ) +
      '</div>'
    )
  if (ch === 4) {
    const ray = beam(v)
    return (
      '<div class="optics"><svg class="beam" viewBox="0 0 5 5"><polyline points="' +
      ray.path.map((p) => p.join(',')).join(' ') +
      '" fill="none" stroke="#ffdb75" stroke-width=".063"/></svg>' +
      grid(25, (i) =>
        mirrors.includes(i)
          ? key(i, v[mirrors.indexOf(i)] === '1' ? '╲' : '╱')
          : '<i class="' +
            (ray.seen.has(i) ? 'shine' : '') +
            '">' +
            ([7, 13].includes(i) ? '◉' : i === 19 ? '✦' : i === 15 ? '☀' : '') +
            '</i>'
      ) +
      '</div>'
    )
  }
  return (
    '<div class="filters">' +
    memories
      .slice(0, 5)
      .map((m) => '<span>' + m.token + ' · ' + m.year + '<b>' + flashText(m.pulse) + '</b></span>')
      .join('') +
    '</div><div class="transmit">' +
    grid(5, (i) => '<span>' + (flashText(v.slice(2 * i, 2 * i + 2)) || '　') + '</span>') +
    '</div><div class="actions">' +
    key(0, '• Short') +
    key(1, '— Long') +
    '</div>'
  )
}
export function drawer(s, ch, selection, hints, error, replay = null) {
  const m = memories[ch],
    v = replay ?? s.memories[ch] ?? blank(ch)
  if (s.unlocked > ch && replay === null)
    return `<div class="reveal">${icon(ch === 5 ? 'mail' : 'key')}${heading(ch === 5 ? 'Through the window' : m.year + ' · ' + m.token + ' &nbsp; ' + flashText(m.pulse), m.name)}
 <p>${m.reveal}</p>
 <div class="actions">${btn('replay', 'Replay puzzle')}${btn(ch === 5 ? 'end' : 'next:' + (ch + 1), ch === 5 ? 'Open the door' : 'Visit ' + ['', 'the Music Rooms', 'the Boathouse', 'the Walled Garden', 'the Lantern Gallery', 'the Star Pavilion'][ch + 1], 'primary')}</div></div>`
  return `<div class="page memory">${heading('Drawer ' + (ch + 1) + ' of 6', m.name)}
 <p>${m.task}</p>${puzzle(ch, v, selection)}
 <div class="actions">${btn('pieceReset', 'Reset')}${ch === 2 || ch === 5 ? btn('backspace', 'Undo') : ''}${btn('recall', ch === 5 ? 'Send signal' : 'Check', 'primary')}</div>
 ${error ? '<p class="error" role="alert">' + error + '</p>' : ''}</div>
 <div class="page"><div class="kicker">Inside the sea chest</div><p class="memoryStory">${m.scene}</p>
 ${m.slips.map((text, i) => `<div class="slip"><b>${i + 1}</b>${text}</div>`).join('')}
 ${btn('pieceHint', hints === 0 ? 'A hint' : hints === 1 ? 'Show solution' : 'Hide help', 'text')}
 ${hints ? '<p class="hint">' + (hints === 1 ? m.hint : m.answer) + '</p>' : ''}</div>`
}
