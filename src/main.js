import { drawer } from './drawers.js'
import { blank, revise, resolved } from './memories.js'
import { openDrawer } from './state.js'
import './style.css'
import { icon, cover, crest } from './art.js'
import { gameView } from './view.js'
import { plants, chapters } from './story.js'
import { adjust, initial } from './puzzles.js'
import { newSave, restore, collect, grow, unlock, values, specimens } from './state.js'
import { startAudio, setSound, setChapter, cue } from './audio.js'
import * as ui from './interface.js'
import { mountWindow } from './windows.js'
import './windows.css'

const $ = (s) => document.querySelector(s),
  { btn, heading } = ui
const title = $('#title'),
  overlay = $('#overlay'),
  hud = $('#hud'),
  world = $('#world')
const gameKey = 'larkspur-house.v1',
  prefKey = gameKey + '.prefs'
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
const s = restore(read(gameKey)),
  options = {
    lighting: true,
    sound: true,
    pins: true,
    motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    sensitivity: 1,
    ...read(prefKey),
  }
let view,
  screen = '',
  current = 0,
  hints = 0,
  error = '',
  playing = false,
  roomName = '',
  toastTimer,
  writing = true
let page = 0
function notify(msg) {
  const t = $('#toast')
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => t.classList.remove('show'), 3500)
}
function save() {
  try {
    localStorage.setItem(gameKey, JSON.stringify(s))
    localStorage.setItem(prefKey, JSON.stringify(options))
  } catch {
    if (writing) notify('Saving unavailable. Export a copy in Settings.')
    writing = false
  }
}
function repaintTitle() {
  title.innerHTML = playing ? '' : cover(s.started, options.sound)
  title.classList.toggle('still', !options.motion)
  setSound(options.sound)
}
function refreshHud() {
  hud.innerHTML = playing ? ui.hud(s, roomName) : ''
  hud.hidden = !!screen
}
function close() {
  screen = ''
  overlay.replaceChildren()
  title.inert = false
  refreshHud()
  view?.pause(!playing)
}
function show(name, body, wide = false) {
  const same = screen === name,
    old = overlay.firstElementChild?.scrollTop ?? 0
  const key = document.activeElement?.dataset?.a
  screen = name
  title.inert = true
  view?.pause(true)
  hud.hidden = true
  overlay.innerHTML = `<article role="dialog" aria-modal="true" class="paper ${wide ? 'wide' : ''} ${name} ${same ? 'keep' : ''}" tabindex="-1">${ui.closeBtn}${body}</article>`
  const el = overlay.firstElementChild
  el.focus({ preventScroll: true })
  if (same) {
    el.scrollTop = old
    if (key && /^[a-zA-Z0-9:-]+$/.test(key))
      el.querySelector('[data-a="' + key + '"]')?.focus({ preventScroll: true })
  }
}
function travel(ch, r = 1, intro = false) {
  if (ch > s.unlocked || !chapters[ch]) return
  s.chapter = ch
  s.room = r
  page = ch
  current = ch * 3
  setChapter(ch)
  view.load(ch, r)
  close()
  save()
  if (intro) show('letter', ui.letter(ch))
}
function begin() {
  startAudio()
  if (!view) {
    try {
      view = gameView(
        world,
        s,
        use,
        (name, room) => {
          roomName = name
          s.room = room
          refreshHud()
          save()
        },
        options
      )
    } catch (e) {
      console.error(e)
      show(
        'warning',
        heading('Graphics', 'WebGL 2 unavailable') +
          '<p>Try a current version of Chrome, Edge, Firefox or Safari with graphics acceleration enabled.</p>'
      )
      return
    }
  }
  const intro = !s.started
  playing = true
  s.started = true
  repaintTitle()
  travel(s.chapter, s.room, intro)
}
function menu() {
  playing = false
  close()
  repaintTitle()
  world.hidden = true
}
function journal(id) {
  current = id ?? specimens(s.chapter).find((p) => !s.grown.includes(p.id))?.id ?? s.chapter * 3
  show('journal', ui.entry(s, current), true)
}
function use({ kind, id }) {
  hints = 0
  error = ''
  if (kind === 'gate') return gate(id)
  if (kind === 'tool') {
    current = id
    if (s.grown.includes(id)) return show('flower', ui.flowering(s, plants[id]))
    cue('open')
    return bench()
  }
  collect(s, kind, id)
  save()
  current = kind === 'seed' ? id : Math.floor(id / 3)
  cue(kind === 'seed' ? 'seed' : 'note')
  show('discoveryBox', ui.discover(s, kind, id))
}
function bench() {
  show('bench', ui.bench(s, plants[current], hints, error), s.seeds.includes(current))
}
let selection = -1,
  replay = null
function presentMemory() {
  show('drawer', drawer(s, page, selection, hints, error, replay), replay !== null || s.unlocked <= page)
}
function gate(ch = s.chapter) {
  page = ch
  replay = null
  if (s.unlocked > ch || s.memories[ch] != null) {
    selection = -1
    return presentMemory()
  }
  show('gate', ui.chest(s, ch, hints, error))
}
function help() {
  show(
    'help',
    `${heading('Larkspur House', 'How to play')}
 <p><b>Explore.</b> Walk with W A S D, or click the floor. Drag to look around or use the arrow keys. Hold Shift to walk faster. Touch controls also work.</p>
 <p><b>Investigate.</b> Select a gold diamond or press E for the nearest one in view. Find a seed packet and read notes in all three rooms and on the garden terrace. Dimmed diamonds mark discoveries.</p>
 <p><b>Grow.</b> Use J for your journal and M for the map. Each plant has its own instrument. Combine clues, adjust the controls and tend your plant. You can try as often as you like.</p>
 <p><b>Unlock.</b> Bloom three plants and use their measurements to open a drawer of Nell’s sea chest. Piece together the memory inside for your next letter. Restore the stained glass for an optional keepsake in each chapter.</p>
 <p>Escape pauses or closes a page. Progress saves here automatically.</p>
 ${btn('close', 'Got it', 'primary')}`
  )
}
function settings() {
  const toggle = (key, text) =>
    btn(
      'toggle:' + key,
      `<span>${text}</span><b>${options[key] ? 'On' : 'Off'}</b>`,
      'setting',
      'aria-pressed="' + options[key] + '"'
    )
  show(
    'settings',
    `${heading('Preferences', 'Settings')}${toggle('sound', 'Music & sounds')}${toggle('lighting', 'Soft light & shadows')}${toggle('motion', 'Floating pollen & growth')}${toggle('pins', 'Distant object markers')}
 ${btn('sensitivity', 'Look sensitivity <b>' + { 0.6: 'Low', 1: 'Normal', 1.5: 'High' }[options.sensitivity] + '</b>', 'setting')}
 <div class="actions">${btn('full', icon('full') + 'Full screen')}${btn('help', icon('book') + 'How to play')}</div>
 <h3>Saved game</h3>
 <p>${s.started ? s.grown.length + ' of 18 plants in bloom · ' + s.restored.length + ' of 6 windows restored' : 'No garden started yet.'}</p>
 <div class="actions">${s.started ? btn('export', 'Export save', 'primary') : ''}${btn('import', 'Load file')}${s.started ? btn('restart', 'Start over', 'text') : ''}</div>
 ${playing ? btn('menu', 'Return to title') : ''}`
  )
}
function windowPuzzle() {
  show(
    'window',
    heading(ui.chapterTag(s.chapter), 'The stained glass') + '<div id="tiles"></div><p id="reward"></p>'
  )
  const rewards = [
    'A brass key with a second, smaller key tied to it.',
    'A dance card with a violet pressed inside.',
    'A length of faded red thread.',
    'A tiny pear carved from driftwood.',
    'A piece of blue sea glass.',
    'Two ribbons tied in a bow.',
  ]
  const reward = () => {
    $('#reward').textContent = 'Keepsake found · ' + rewards[s.chapter]
  }
  if (s.restored.includes(s.chapter)) reward()
  mountWindow($('#tiles'), s.chapter, s.windows[s.chapter], (state, done) => {
    s.windows[s.chapter] = state
    if (done && !s.restored.includes(s.chapter)) {
      s.restored.push(s.chapter)
      view.restoreGlass()
      cue('unlock')
      reward()
    }
    save()
  })
}
function ending() {
  cue('end')
  show(
    'end',
    `<div class="homecoming" role="img" aria-label="A lantern, a pear seedling and a small boat coming home across the bay"></div><div class="letter">${heading('The last letter', 'Home at last')}
 <p>There is a knock, two quick taps and one slow. Nell stands on the step with the teacup in both hands. A green shoot has pushed through the soil.\n\n“Wherever I go,” she begins, and you finish the promise together. “I will grow something with you.”\n\nYou set the cup down very carefully and forget the tree entirely.\n\nIn the spring you plant it by the gate. Beneath it you put a bench just wide enough for two.</p>
 <div class="dedication">For my wife<br><em>Of all the places we could be, my favourite is wherever you are.</em></div>
 <div class="actions">${btn('close', 'Stay in the garden', 'primary')}${btn('menu', 'Title screen')}</div></div>`
  )
}
function change(a, args) {
  const p = plants[current],
    v = values(s, p),
    [i, j, d] = args.map(Number),
    c = p.controls[i]
  if (a === 'adjust') {
    v[i] = adjust(c, v[i], j, d)
    cue('key', c.type === 'song' ? j : 0)
  } else if (a === 'undo') v[i] = v[i].slice(0, -1)
  else v[i] = initial(c)
  s.work[current] = v
  save()
  error = ''
  bench()
}
function exportSave() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }))
  a.download = 'Larkspur House.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function importSave() {
  const file = document.createElement('input')
  file.type = 'file'
  file.accept = '.json'
  file.onchange = async () => {
    try {
      const json = JSON.parse(await file.files[0].text())
      if (
        json.version !== 1 ||
        json.started !== true ||
        !Array.isArray(json.grown) ||
        !Array.isArray(json.seeds)
      )
        throw Error()
      if (s.started && !confirm('Replace your current garden with this save?')) return
      Object.assign(s, restore(json))
      view?.invalidate()
      save()
      menu()
      world.hidden = false
      begin()
    } catch {
      notify('That file could not be loaded as a Larkspur House save.')
    }
  }
  file.click()
}
function dispatch(action) {
  const [a, ...args] = action.split(':'),
    [i, j] = args.map(Number)
  if (a === 'close') {
    cue('close')
    return close()
  }
  if (a === 'full') {
    try {
      const result = document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      result.catch(() => notify('Use your browser’s full screen command.'))
    } catch {
      notify('Use your browser’s full screen command.')
    }
    return
  }
  if (a === 'help') return help()
  if (a === 'begin') {
    world.hidden = false
    return begin()
  }
  if (a === 'settings') return settings()
  if (a === 'sound' || a === 'toggle' || a === 'sensitivity') {
    const key = args[0] ?? a
    options[key] = a === 'sensitivity' ? { 1: 1.5, 1.5: 0.6, 0.6: 1 }[options[key]] : !options[key]
    repaintTitle()
    save()
    if (options.sound) startAudio()
    if (screen === 'settings') settings()
    return
  }
  if (a === 'menu') return menu()
  if (a === 'restart') {
    if (confirm('Erase this garden and start again? Export a save first if you want to keep it.')) {
      Object.assign(s, newSave())
      save()
      menu()
      location.reload()
    }
    return
  }
  if (a === 'export') return exportSave()
  if (a === 'import') return importSave()
  if (!playing) return
  if (a === 'pause')
    return show(
      'pause',
      `${crest}${heading('Larkspur House', 'Paused')}<div class="stack">${btn('close', 'Resume', 'primary')}${btn('help', 'How to play')}${btn('settings', 'Settings')}${btn('menu', 'Return to title')}</div>`
    )
  if (a === 'map') {
    cue('open')
    return show('atlas', ui.atlas(s))
  }
  if (a === 'travel') return travel(i)
  if (a === 'warp') {
    view.warp(i)
    return close()
  }
  if (a === 'letter') return show('letter', ui.letter(i ?? s.chapter))
  if (a === 'journal' || a === 'journalCh') {
    cue('open')
    return journal(a === 'journalCh' ? i * 3 : i)
  }
  if (a === 'find') {
    const p = plants[args[0] === 'clue' ? Math.floor(j / 3) : j]
    if (s.chapter !== p.chapter) travel(p.chapter)
    view.find(args[0], j)
    close()
    return
  }
  if (a === 'window') return windowPuzzle()
  if (a === 'gate') {
    hints = 0
    error = ''
    return gate(i ?? s.chapter)
  }
  if (a === 'lock') {
    const val = [...(s.locks[page] ?? '000')]
    val[i] = (+val[i] + j + 10) % 10
    s.locks[page] = val.join('')
    error = ''
    cue('key', i)
    save()
    return gate(page)
  }
  if (a === 'replay') {
    selection = -1
    hints = 0
    error = ''
    replay = blank(page)
    return presentMemory()
  }
  if (['piece', 'pieceReset', 'pieceHint', 'recall', 'backspace'].includes(a)) {
    let v = replay ?? s.memories[page]
    error = ''
    if (a === 'pieceReset') {
      v = blank(page)
      selection = -1
    }
    if (a === 'pieceHint') hints = (hints + 1) % 3
    if (a === 'backspace' && v.length > blank(page).length) v = v.slice(0, -1)
    if (a === 'piece') {
      if (page === 1 && selection === -1) selection = i
      else {
        v = revise(page, v, i, selection)
        selection = -1
      }
      cue('key', page === 5 ? i * 4 : i % 7)
    }
    if (replay !== null) replay = v
    else s.memories[page] = v
    if (a === 'recall') {
      if (replay !== null ? resolved(page, v) : unlock(s)) {
        replay = null
        cue('unlock')
        hints = 0
      } else {
        error = 'Something is still out of place. Read the scraps again.'
        cue('wrong')
      }
    }
    save()
    presentMemory()
    if (error || a === 'pieceHint')
      $('.drawer .error, .drawer .hint')?.scrollIntoView({ block: 'nearest' })
    return
  }
  if (a === 'unlock') {
    if (openDrawer(s)) {
      cue('unlock')
      save()
      error = ''
      hints = 0
      return gate(page)
    }
    cue('wrong')
    error = 'The lock holds. Check the order of your flowers.'
    return gate(page)
  }
  if (a === 'next') return travel(i, 1, true)
  if (a === 'end') return ending()
  if (a === 'hint') {
    hints = (hints + 1) % (screen === 'gate' ? 2 : 3)
    if (screen === 'gate') gate(page)
    else {
      bench()
      $('.hint')?.scrollIntoView({ block: 'nearest' })
    }
    return
  }
  if (['adjust', 'undo', 'reset'].includes(a)) return change(a, args)
  if (a === 'grow') {
    const p = plants[current]
    if (grow(s, p)) {
      cue('bloom')
      save()
      view.find('tool', p.id)
      view.grow(p.id)
      close()
      const ch = s.chapter
      setTimeout(
        () => {
          if (playing && s.chapter === ch && !screen) show('flower', ui.flowering(s, p))
        },
        options.motion ? 2000 : 80
      )
    } else {
      const match = p.controls.filter((c, k) => c.solution === values(s, p)[k]).length
      error = match
        ? 'A leaf uncurls. Some of your settings are right.'
        : 'The seed lies still. Check your notes and try again.'
      cue('wrong')
      bench()
      $('.error')?.scrollIntoView({ block: 'nearest' })
    }
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-a]')
  if (button && !button.disabled) dispatch(button.dataset.a)
  else if (e.target === overlay) close()
})
hud.onpointerdown = (e) => {
  const b = e.target.closest('[data-walk]')
  if (b) {
    b.setPointerCapture(e.pointerId)
    view.press(b.dataset.walk, true)
    const release = (ev) => {
      if (ev.pointerId !== e.pointerId) return
      view.press(b.dataset.walk, false)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
  }
}
document.addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.altKey || e.ctrlKey) return
  if (e.key === 'Escape') {
    if (screen) close()
    else if (playing) dispatch('pause')
    return
  }
  if (!playing) return
  if (e.code === 'KeyJ' || e.code === 'KeyM') {
    const journalKey = e.code === 'KeyJ'
    if (screen === (journalKey ? 'journal' : 'atlas')) close()
    else dispatch(journalKey ? 'journal' : 'map')
  }
})
repaintTitle()
