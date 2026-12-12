// Nell built a pocket signalling lamp. Its five engraved filters also tell the
// story in a different order from the drawers in which they were packed.
export const memories = [
  {
    name: 'The model house',
    token: 'Key',
    pulse: '01',
    year: 1902,
    scene:
      'A tiny model of Larkspur House sits under a glass dome. Even the wisteria is there, in loops of purple cotton. The windows have little brass switches.',
    task: 'Light the three windows Nell could see from the lighthouse.',
    slips: [
      'The kettle boiled in the kitchen. You never bothered with a lamp in the scullery.',
      'I saw your shadow upstairs, directly above the kitchen.',
      'The third light was at the far end of the upstairs landing, as far from your shadow as possible.',
    ],
    hint: 'Find the kitchen downstairs. Look directly above it, then follow the landing to its more distant end.',
    answer: 'Light the Kitchen, Study and Nursery.',
    reveal:
      'The roof lifts. Inside is a brass key stamped 1902. That was the year we bought the house. The solicitor handed the key to me and called Nell my companion. She opened the door and carried me over the threshold in full view of his office.',
  },
  {
    name: 'The dance card',
    token: 'Violet',
    pulse: '10',
    year: 1888,
    scene:
      'Five scraps of a dance card lie beneath the lining. Half a violet clings to the back. My own handwriting is on the other side, a little crooked from the rain.',
    task: 'Put the scraps in order from first to last. Select two to swap them.',
    slips: [
      'We opened with a march. The polka came immediately before the waltz.',
      'My heel snapped during the third dance. Nell held my elbow while I tried to finish the waltz.',
      'We escaped during the quadrille. I could hear the final reel all the way down the quay.',
    ],
    hint: 'The waltz was third and the reel was last. Place the polka next to the waltz.',
    answer: 'March, Polka, Waltz, Quadrille, Reel.',
    reveal:
      'The violet fits together. Underneath is the date, 1888. On the harbour wall I took off both shoes. Nell was halfway through a story about a runaway seal when she noticed and took hers off too. We walked another mile in our stockings.',
  },
  {
    name: 'The red thread',
    token: 'Thread',
    pulse: '00',
    year: 1891,
    scene:
      'A chart has been sewn into the lid. Nell has pinned one end of a red thread at the quay. The other end is wound round a tiny anchor.',
    task: 'Trace the crossing from the quay to the lamp. Tap each next square along an edge. Avoid rocks and never cross your thread.',
    slips: [
      'First reach the bell buoy. The reef gives you no room to turn until you are below it.',
      'Then pass the wreck and the seal rock, in that order. We always waved at the seals.',
      'Reach the lighthouse on the ninth square, counting the quay as the first.',
    ],
    hint: 'Climb from the quay to the buoy, then follow the second row east. At the wreck, head south for the seals.',
    answer: 'Quay, north, north, east, east, south, east, north, north to the lamp.',
    reveal:
      'The red wool ends at a line in her log from 1891. “First solo crossing. Ada on the quay until I could no longer make out her face. At dusk two short lights from her window.” I had forgotten I stood there so long.',
  },
  {
    name: 'The orchard plan',
    token: 'Pear',
    pulse: '11',
    year: 1895,
    scene:
      'An envelope marked “For the day I have a garden” holds a plan of the orchard we once imagined. Someone has drawn a pear tree in every margin.',
    task: 'Plant one pear tree in each row and each column. Trees cannot touch, even diagonally. Stones are unplantable.',
    slips: [
      'In the top row, leave the westernmost square for the gate. West is left.',
      'The tree on the south edge needs to be farther east than the tree on the north edge.',
      'No two trees share a row or column. Leave room for the branches, even across corners.',
    ],
    hint: 'The northern tree cannot be at either end. Try the second square and rule out all touching squares below.',
    answer: 'From top to bottom plant in columns 2, 4, 1 and 3.',
    reveal:
      'In a corner she wrote “1895. If I ever get to stay ashore.” We drew this on the back of a shipping notice during the fog. I had assumed she wanted a grand orchard. She had drawn a little bench under every tree.',
  },
  {
    name: 'The blue pane',
    token: 'Glass',
    pulse: '01',
    year: 1899,
    scene:
      'A sliver of sea glass slides from a velvet bag. Beside it is a miniature of the mirror box we made the summer Nell asked me to marry her.',
    task: 'Turn the little mirrors. Send the beam from the left through both blue lenses and out to the star on the right.',
    slips: [
      'The light travels in straight lines. Only the brass mirrors turn it.',
      'Both blue circles must be on the lit path. Follow the beam a single mirror at a time.',
      'A rising slash sends light arriving from the left upwards. A falling one sends it down.',
    ],
    hint: 'Lift the beam at the first mirror. Take the high road across both upper mirrors before returning to the lower row.',
    answer: 'The two left mirrors should look like / and the two right mirrors like \\.',
    reveal:
      'The star fills with blue light. We had no rings in 1899. She held the glass up to my eye and asked if I could see us old and grey. I said I could see a very blue seagull, and yes.',
  },
  {
    name: 'The answering lamp',
    scene:
      'A lantern no bigger than a teapot rises from the last drawer. The five brass filters slide into its rim. Nell has left a space for my hand on the shutter.',
    task: 'Send our five pairs of flashes in the order we lived them, earliest first. Each mark is one flash. There is no time limit.',
    slips: [
      'The dates belong to us. The order in which you found the filters belongs to the chest.',
      'Read the pair on each filter from left to right. A dot is a short flash and a dash is a long one.',
      'When I see our whole story in your window, I’ll know which light to come home to.',
    ],
    hint: 'Begin with the violet, then the thread. The pear came before the glass. Our house key came last.',
    answer: 'Long short · short short · long long · short long · short long.',
    reveal:
      'A light answers from the water. Long, short. Two quick flashes. Our whole story, coming back across the bay. A boat is coming in.',
  },
]
export const rooms = [
  'Nursery',
  'Attic',
  'Study',
  'Spare room',
  'Parlour',
  'Scullery',
  'Kitchen',
  'Pantry',
]
export const dances = ['Reel', 'Waltz', 'March', 'Quadrille', 'Polka']
export const chart = [
  '',
  'Rock',
  '',
  'Lamp',
  'Buoy',
  '',
  'Wreck',
  '',
  '',
  'Rock',
  'Seals',
  '',
  'Quay',
  'Rock',
  'Rock',
  '',
]
export const flashCode = memories
  .slice(0, 5)
  .sort((a, b) => a.year - b.year)
  .map((m) => m.pulse)
  .join('')
export const flashText = (s) => [...s].map((n) => (n === '0' ? '•' : '—')).join(' ')
export const blank = (ch) => ['00000000', '01234', 'c', '0000000000000000', '0110', ''][ch]
export const mirrors = [6, 8, 16, 18]
export function beam(state) {
  let x = -1,
    y = 3,
    dx = 1,
    dy = 0
  const path = [[-0.5, 3.5]],
    seen = new Set()
  for (let i = 0; i < 40; i++) {
    x += dx
    y += dy
    path.push([x + 0.5, y + 0.5])
    if (x < 0 || x > 4 || y < 0 || y > 4) break
    const pos = y * 5 + x
    seen.add(pos)
    const k = mirrors.indexOf(pos)
    if (k !== -1) [dx, dy] = state[k] === '0' ? [-dy, -dx] : [dy, dx]
  }
  return { path, seen, solved: x === 5 && y === 3 && seen.has(7) && seen.has(13) }
}
export function revise(ch, state, i, j) {
  if (!Number.isInteger(i) || i < 0) return state
  const flip = (idx) => [...state].map((n, k) => (k === idx ? (n === '0' ? '1' : '0') : n)).join('')
  if (ch === 0 && i < 8) return flip(i)
  if (ch === 1 && i < 5 && Number.isInteger(j) && j >= 0 && j < 5) {
    const a = [...state]
    ;[a[i], a[j]] = [a[j], a[i]]
    return a.join('')
  }
  if (ch === 2) {
    const key = i.toString(16)
    if (i >= 16 || chart[i] === 'Rock' || state.includes(key) || state.length >= 9) return state
    const prev = parseInt(state.at(-1), 16)
    if (Math.abs((prev % 4) - (i % 4)) + Math.abs((prev >> 2) - (i >> 2)) === 1) return state + key
  }
  if (ch === 3 && i < 16 && ![0, 6, 9].includes(i)) return flip(i)
  if (ch === 4 && mirrors.includes(i)) return flip(mirrors.indexOf(i))
  if (ch === 5 && i <= 1 && state.length < 10) return state + i
  return state
}
export function validMemory(ch, v) {
  if (typeof v !== 'string') return false
  if (ch === 1) return v.length === 5 && [...v].sort().join('') === blank(1)
  if (ch === 2)
    return (
      /^c[0-9a-f]{0,8}$/.test(v) &&
      v
        .slice(1)
        .split('')
        .reduce((s, d) => revise(2, s, parseInt(d, 16)), blank(2)) === v
    )
  if (ch === 5) return /^[01]{0,10}$/.test(v)
  return v.length === blank(ch).length && /^[01]+$/.test(v)
}
export function resolved(ch, v) {
  if (!validMemory(ch, v)) return false
  if (ch === 0) return v === '10100010'
  if (ch === 1) return v === '24130'
  if (ch === 2)
    return (
      v.length === 9 &&
      v.endsWith('3') &&
      v.indexOf('4') >= 0 &&
      v.indexOf('4') < v.indexOf('6') &&
      v.indexOf('6') < v.indexOf('a')
    )
  if (ch === 3) return v === '0100000110000010'
  if (ch === 4) return beam(v).solved
  return v === flashCode
}

// Ada's observations can be read in any order within a chapter.
export const margins = [
  'She always puts the kettle on before she takes her coat off. I’ve laid two cups out in the kitchen, a little prematurely.',
  'The smallest chime used to hang from the study latch. Lean out of that window and you can see straight down into the kitchen yard.',
  'I found the nursery scissors under the rose pot. We never did move those boxes. The room still has the best view of the light.',
  'The organist was my cousin Kit. She swore she could see me limping all the way from the loft.',
  'I kept the broken heel. It has a scuff of ivory paint from where I kicked the stage on the third dance.',
  'A fiddle was the last thing we heard from the hall. The same eight bars, faster every time, until we were out of earshot.',
  'On my copy of the chart the quay is worn quite through. I must have traced her crossing a thousand times.',
  'The wreck is a rookery now. Each April we argue about who saw the first black-backed gull.',
  'We named the largest seal Captain Pike. He was always waiting just south of the wreck.',
  'Nell wants a hive between the pears. She has drawn every bee individually, with a smile.',
  'I miss the pears we nicked from the vicarage. I suspect the vicar knew. He kept a ladder against the wall for us.',
  'She used to say we needed one bench for every season. I pointed out we’d have to shovel the snow off winter.',
  'I meant to make the glass into a brooch. We ended up with a box of mirrors and a dreadful burn on the dining table.',
  'She sat for a photograph that summer. In the negative, the glass in her hand came out almost white.',
  'I wore the blue ribbon until the dye came off on my collar. It’s around the letters now.',
  'The moon was new on my first night alone here. I slept in the study with the curtains wide open.',
  'I could set a clock by the light. Tonight I keep looking up, expecting it to hesitate.',
  'I found two ends of red thread in the fold of the packet. One is still tied in a tiny bow.',
]
