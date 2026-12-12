import { icon, plate, crest } from './art.js'
import { chapters, plants } from './story.js'
import { specimens, values, ready } from './state.js'
import { answerText, gateCode } from './puzzles.js'
export const btn = (action, label, cls = '', extra = '') =>
  `<button data-a="${action}" class="${cls}" ${extra}>${label}</button>`
export const closeBtn = btn('close', icon('close'), 'x', 'aria-label="Close"')
export const heading = (tag, name) => `<div class="kicker">${tag}</div><h2>${name}</h2>`
export const rooms = (ch) => [...chapters[ch].rooms, 'Garden Terrace']
const stats = (p) =>
  `<div class="stats"><span>${p.height} cm</span><span>${p.hour} am</span><span>${p.leaves} leaves</span></div>`
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI']
export const chapterTag = (ch) => 'Chapter ' + roman[ch] + ' &nbsp;·&nbsp; ' + chapters[ch].name
export function hud(s, name) {
  const done = ready(s, s.chapter),
    count = specimens(s.chapter).filter((p) => s.grown.includes(p.id)).length
  return `<div class="where"><small>${chapterTag(s.chapter)}</small><b>${name}</b></div>
 <div class="top">${btn('journal', icon('book') + '<span>Journal</span><kbd>J</kbd>', 'hudBtn', 'aria-label="Field journal"')}${btn('map', icon('map') + '<span>Map</span><kbd>M</kbd>', 'hudBtn', 'aria-label="Estate map"')}${btn('pause', icon('pause'), 'glass', 'aria-label="Pause"')}</div>
 <div class="objectives">${btn(done ? 'gate' : 'journal', icon(done ? 'key' : 'leaf') + (done ? (s.unlocked > s.chapter ? 'Open sea chest' : 'Unlock the chest') : count + ' / 3 in bloom'), 'hudBtn')}${btn('window', icon('full') + (s.restored.includes(s.chapter) ? 'Glass restored' : 'Glass puzzle'), 'hudBtn')}</div>
 <div class="movement">${[
   ['KeyA', '←'],
   ['KeyW', '↑'],
   ['KeyS', '↓'],
   ['KeyD', '→'],
 ]
   .map(([key, label]) => `<button class="glass" data-walk="${key}">${label}</button>`)
   .join('')}</div>
 <div class="controls">W A S D &nbsp; Walk &nbsp; · &nbsp; Drag to look &nbsp; · &nbsp; Click to explore</div>`
}
export function letter(ch) {
  const c = chapters[ch]
  return `<div class="letter">${crest}${heading(chapterTag(ch), c.title)}
 <p>${c.letter}</p><div class="signature">Yours, Nell</div>
 ${btn('close', ch ? 'Explore ' + c.name : 'Enter the Glasshouse', 'primary')}</div>`
}
export function atlas(s) {
  const ch = s.chapter
  return `${heading('Larkspur House', 'Estate map')}
 <div class="areas">${chapters.map((c, i) => btn('travel:' + i, `<small>${roman[i]}</small>${c.name}${i > s.unlocked ? icon('lock') : i < s.unlocked ? icon('check') : ''}`, i === ch ? 'active' : '', i > s.unlocked ? 'disabled' : '')).join('')}</div>
 <div class="floor">${rooms(ch)
   .map((r, i) =>
     btn(
       'warp:' + i,
       `<strong>${r}</strong><small>${i === s.room ? 'You are here' : i === 3 ? 'Outdoor notes & sea chest' : specimens(ch).find((p) => p.room === i).tool}</small>`,
       i === s.room ? 'here' : ''
     )
   )
   .join('')}</div>
 <p>Choose a room to walk there. Bloom all three plants and open the sea chest to reach the next area.</p>
 <div class="actions">${btn('letter', icon('mail') + 'Reread letter')}${btn('gate', icon('key') + 'Sea chest', 'primary')}</div>`
}
export function entry(s, id) {
  const p = plants[id],
    ch = p.chapter,
    grown = s.grown.includes(id),
    seed = s.seeds.includes(id)
  return `<div class="page illustration">
 <div class="kicker">Field journal &nbsp; / &nbsp; Plate ${String(id + 1).padStart(2, '0')}</div>
 ${plate(id)}<h2>${p.name}</h2><p class="italic">${grown ? p.bloom : p.seed}</p>
 ${grown ? stats(p) : btn('find:' + (seed ? 'tool' : 'seed') + ':' + id, icon('map') + (seed ? 'Find ' + p.tool.toLowerCase() : 'Find seed packet'), 'primary')}
 </div><div class="page">
 <div class="kicker">${chapterTag(ch)}</div>
 <div class="tabs">${specimens(ch)
   .map((v) =>
     btn(
       'journal:' + v.id,
       (s.grown.includes(v.id) ? icon('check') : '') + v.name,
       v.id === id ? 'active' : ''
     )
   )
   .join('')}</div>
 <h3>Field notes</h3>
 ${notes(s, p, true)}
 <div class="actions">${btn('journalCh:' + (ch - 1), icon('left'), '', 'aria-label="Previous chapter" ' + (ch === 0 ? 'disabled' : ''))}${btn('letter:' + ch, icon('mail') + 'Letter')}${btn('gate:' + ch, icon('key') + 'Chest')}${btn('journalCh:' + (ch + 1), icon('right'), '', 'aria-label="Next chapter" ' + (ch >= Math.min(s.unlocked, 5) ? 'disabled' : ''))}</div>
 </div>`
}
function notes(s, p, links) {
  return p.clues
    .map((q) => {
      if (s.clues.includes(q.id)) return `<div class="note"><b>${q.title}</b><p>${q.body}</p></div>`
      return `<div class="note missing">${icon('eye')}<span>${q.title}<small>${chapters[p.chapter].rooms[q.room]} or its terrace</small></span>${links ? btn('find:clue:' + q.id, 'Locate', 'text') : ''}</div>`
    })
    .join('')
}
export function discover(s, kind, id) {
  const isSeed = kind === 'seed',
    p = plants[isSeed ? id : Math.floor(id / 3)],
    q = p.clues[id % 3]
  return `<div class="discovery">${isSeed ? plate(p.id) : icon('mail')}${heading((isSeed ? 'Seed packet' : 'Field note') + ' &nbsp;·&nbsp; ' + p.name, isSeed ? p.name : q.title)}
 <p>${isSeed ? p.seed : q.body}</p><small>${icon('check')} Filed in your journal</small>
 <div class="actions">${btn('journal:' + p.id, icon('book') + 'View journal')}${btn('close', 'Keep exploring', 'primary')}</div></div>`
}
function control(c, v, i) {
  const action = (idx, delta = 1) => 'adjust:' + i + ':' + idx + ':' + delta
  const stepper = (value, j, title) =>
    `<div class="step"><small>${title}</small><div>${btn(action(j, -1), '−', '', 'aria-label="Decrease ' + title + '"')}<strong>${value}</strong>${btn(action(j), '+', '', 'aria-label="Increase ' + title + '"')}</div></div>`
  let body = '',
    help = ''
  if (c.type === 'dial')
    body = c.options
      .map((o, j) => btn(action(0, j - c.options.indexOf(v)), o, v === o ? 'selected' : ''))
      .join('')
  if (c.type === 'mix' || c.type === 'gear') {
    body = [...v].map((n, j) => stepper(n, j, c.options?.[j] ?? '№ ' + (j + 1))).join('')
    if (c.type === 'gear')
      help = 'Each wheel also turns its right neighbour. The numbers wrap from 4 to 0.'
  }
  if (c.type === 'song') {
    body = `<div class="sequence">${Array.from({ length: c.solution.length }, (_, k) => '<b>' + (c.options[v[k]] ?? '·') + '</b>').join('')}</div>`
    body +=
      c.options.map((o, j) => btn(action(j), o)).join('') +
      btn('undo:' + i, '⌫', '', 'aria-label="Remove last note"')
    help = 'Enter the sequence in order. Use ⌫ to go back.'
  }
  if (c.type === 'grid' || c.type === 'route') {
    const path = c.type === 'route'
    help = path
      ? 'Trace ' +
        c.solution.length +
        ' squares. Move up, down, left or right without revisiting a square.'
      : 'Each switch flips its own lamp and the lamps directly above, below and beside it.'
    body =
      '<div class="squares">' +
      Array.from({ length: 9 }, (_, j) => {
        const idx = v.indexOf(String(j)),
          on = path ? idx >= 0 : v[j] === '1'
        return btn(
          action(j),
          path ? (on ? idx + 1 : '·') : on ? '✦' : '○',
          on ? 'selected' : '',
          'aria-label="Square ' + (j + 1) + '" aria-pressed="' + on + '"'
        )
      }).join('') +
      '</div>' +
      (path ? btn('undo:' + i, '⌫', '', 'aria-label="Undo step"') : '')
  }
  return `<section class="control"><header><b>${c.name}</b>${btn('reset:' + i, 'Reset', 'text')}</header>
 <div class="keys">${body}</div>${help ? '<small>' + help + '</small>' : ''}</section>`
}
export function bench(s, p, hints, error) {
  const v = values(s, p),
    known = s.seeds.includes(p.id)
  if (!known)
    return `<div class="discovery">${plate(p.id)}${heading(p.tool, p.name)}<p>You need a packet of ${p.name} seeds. Look in the ${chapters[p.chapter].rooms[p.seedRoom]}.</p>${btn('find:seed:' + p.id, 'Find the seeds', 'primary')}</div>`
  return `<div class="page">${heading('Growing bench &nbsp;·&nbsp; ' + p.name, p.tool)}
 ${p.controls.map((c, i) => control(c, v[i], i)).join('')}
 ${error ? '<p class="error" role="alert">' + error + '</p>' : ''}
 <div class="actions">${btn('grow', icon('leaf') + 'Tend plant', 'primary')}${btn('hint', hints === 0 ? 'A hint' : hints === 1 ? 'Show solution' : 'Hide help')}</div>
 ${hints ? `<p class="hint">${hints === 1 ? p.hint : p.controls.map((c) => '<b>' + c.name + '</b> &nbsp; ' + answerText(c)).join('<br>')}</p>` : ''}</div>
 <div class="page notes"><div class="mini">${plate(p.id)}<div><h3>${p.name}</h3><p class="italic">${p.seed}</p></div></div>${notes(s, p, true)}</div>`
}
export function flowering(s, p) {
  return `<div class="discovery">${plate(p.id)}${heading('In bloom &nbsp;·&nbsp; ' + s.grown.length + ' of 18', p.name)}<p>${p.bloom}</p>${stats(p)}
 <div class="actions">${btn('close', 'Back to the garden', 'primary')}${ready(s, p.chapter) ? btn('gate', icon('key') + 'Sea chest') : btn('journal', icon('book') + 'Journal')}</div></div>`
}
export function chest(s, ch, hint, error) {
  const open = s.unlocked > ch,
    can = ready(s, ch),
    code = s.locks[ch] ?? '000'
  return `${heading(chapterTag(ch), 'The sea chest')}
 <p>${open ? 'This lock is open.' : can ? chapters[ch].lock : 'Three flowers hold the key. Their measurements will appear here when they bloom.'}</p>
 <div class="records">${specimens(ch)
   .map(
     (p) =>
       `<div>${plate(p.id)}<b>${p.name}</b>${s.grown.includes(p.id) ? stats(p) : btn('journal:' + p.id, 'Field journal', 'text')}</div>`
   )
   .join('')}</div>
 ${
   can && !open
     ? `<div class="tumblers">${[...code].map((n, i) => `<div>${btn('lock:' + i + ':1', '+')}<strong>${n}</strong>${btn('lock:' + i + ':-1', '−')}</div>`).join('')}</div>
 <div class="actions">${btn('unlock', icon('key') + 'Unlock', 'primary')}${btn('hint', hint ? 'Hide code' : 'Show code')}</div>${hint ? '<p>' + gateCode(ch) + '</p>' : ''}${error ? '<p class="error">' + error + '</p>' : ''}`
     : open
       ? btn(
           ch === 5 ? 'end' : 'next:' + (ch + 1),
           ch === 5 ? 'Read the last letter' : 'Visit ' + chapters[ch + 1].name,
           'primary'
         )
       : btn('close', 'Keep exploring', 'primary')
 }`
}
