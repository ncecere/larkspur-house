const paths = {
  play: 'M7 4L20 12 7 20Z',
  book: 'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  gear: 'M10 2H14L15 5L17 6L20 5L22 9L20 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L7 18L4 19L2 15L4 13V11L2 9L4 5L7 6L9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
  audio: 'M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  mute: 'M2 9H6L12 4V20L6 15H2ZM16 9L22 15M22 9L16 15',
  full: 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
  close: 'M5 5L19 19M19 5L5 19',
  map: 'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',
  leaf: 'M4 21L14 11M7 18C1 5 15 8 21 3Q21 22 7 18Z',
  right: 'M5 12H19M13 6L19 12L13 18',
  left: 'M19 12H5M11 6L5 12L11 18',
  lock: 'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
  check: 'M4 13L10 19L21 5',
  mail: 'M2 5H22V19H2ZM2 5L12 13L22 5',
  eye: 'M1 12Q12 -4 23 12Q12 28 1 12ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
  pause: 'M8 5V19M16 5V19',
  key: 'M13 11A5.5 5.5 0 1 1 15 13L7 21H3V17L6 14H9V12Z',
}
export const icon = (name) =>
  `<svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
export const plate = (i) =>
  `<span class="plate sheet${Math.floor(i / 9)}" aria-hidden="true" style="background-position:${(i % 3) * 50}% ${Math.floor((i % 9) / 3) * 50}%"></span>`
const sprig = `<path d="M0 0Q28 -3 51 -26M12 -3Q22 -8 21 -20Q11 -14 12 -3M22 -8Q33 -17 32 -28Q22 -23 22 -8M33 -14Q46 -13 49 -5Q36 -4 33 -14M15 -5Q25 -5 31 4Q18 3 15 -5M42 -19Q54 -20 60 -15Q50 -10 42 -19M40 -18Q38 -29 45 -34Q48 -26 40 -18M51 -26Q52 -36 64 -38Q62 -28 51 -26" fill="currentColor" stroke="currentColor" stroke-width=".8"/><circle cx="59" cy="-24" r="2" fill="currentColor"/><circle cx="33" cy="-6" r="1.8" fill="currentColor"/>`
export const crest = `<svg viewBox="-85 -59 170 72" class="crest" aria-hidden="true"><g transform="translate(4,2) rotate(6)">${sprig}</g><g transform="translate(-4,2) scale(-1,1) rotate(6)">${sprig}</g><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M0 4V-27"/>${Array.from({ length: 8 }, (_, i) => `<ellipse rx="3.8" ry="7.3" cy="-13" transform="translate(0,-34) rotate(${45 * i})"/>`).join('')}<circle cy="-34" r="4" fill="currentColor"/></g></svg>`
export const rule = '<div class="rule"><i></i></div>'
export function cover(hasSave, sound) {
  return `<div class="motes">${Array.from({ length: 38 }, (_, i) => `<i style="left:${(i * 71) % 99}%;top:${(i * 39) % 99}%;animation-delay:-${i * 0.83}s;animation-duration:${8 + (i % 9)}s"></i>`).join('')}</div>
 <div class="top"><button class="glass" data-a="sound" aria-label="Toggle sound">${icon(sound ? 'audio' : 'mute')}</button><button class="glass" data-a="full" aria-label="Full screen">${icon('full')}</button></div>
 <div class="brand">${crest}<h1>Larkspur<br><span>House</span></h1>${rule}
 <button class="begin" data-a="begin">${icon('leaf')}${hasSave ? 'Continue' : 'Begin Game'}${icon('right')}</button>
 <button class="sub" data-a="help">${icon('book')}How to Play</button>
 <button class="sub" data-a="settings">${icon('gear')}Settings</button></div>`
}
