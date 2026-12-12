// Six variations in C, sharing the same pitches as the playable chimes.
// Each phrase spans six pulses. A dash leaves space for a note to ring.
const chords = {
  C: [48, 55, 64, 67],
  D: [50, 57, 65, 69],
  E: [52, 59, 67, 71],
  F: [41, 48, 57, 64],
  G: [43, 50, 59, 62],
  A: [45, 52, 60, 67],
}
const score = [
  { progression: 'CFAGEFDC', melody: '5-3-2- 1---3- 6-5--- 2-----', pulse: 0.4, sea: 0.48, birds: 1 },
  { progression: 'CADGEAFC', melody: '3-5-8- 7-6-5- 4-2-1- 2---5-', pulse: 0.34, sea: 0.2, birds: 0.2 },
  { progression: 'AFGCDGCA', melody: '6---35 4-3--- 2---5- 3-2-1-', pulse: 0.46, sea: 1, birds: 0.42 },
  {
    progression: 'FCGAFDGC',
    melody: '46-5-- 3---1- 2-5-7- 8---6-',
    pulse: 0.36,
    sea: 0.26,
    birds: 1.25,
  },
  {
    progression: 'EAFCDAGC',
    melody: '7-5--- 6---3- 4--6-- 5-----',
    pulse: 0.42,
    sea: 0.32,
    birds: 0.25,
  },
  { progression: 'CFEADCFC', melody: '8---75 6----- 3--2-- 1-----', pulse: 0.5, sea: 0.6, birds: 0 },
]
const scale = [60, 62, 64, 65, 67, 69, 71, 72]
const random = (lo, hi) => lo + (hi - lo) * Math.random()
const hz = (note) => 440 * 2 ** ((note - 69) / 12)
let context, master, room, sea, noise, timer, nextBeat, nextBird
let requested = false,
  enabled = true,
  chapter = 0,
  beat = 0,
  lastStep = -1
const hidden = () => globalThis.document?.hidden === true

function gain(to, value) {
  const node = context.createGain()
  node.gain.value = value
  node.connect(to)
  return node
}

function stereo(to, pan) {
  if (!context.createStereoPanner) return to
  const node = context.createStereoPanner()
  node.pan.value = pan
  node.connect(to)
  return node
}

function buffer(seconds, channels, sample) {
  const length = Math.floor(context.sampleRate * seconds)
  const data = context.createBuffer(channels, length, context.sampleRate)
  for (let c = 0; c < channels; c++) {
    const samples = data.getChannelData(c)
    for (let i = 0; i < length; i++) samples[i] = sample(i / length)
  }
  return data
}

function waves(rate, frequency, pan) {
  const source = context.createBufferSource()
  source.buffer = noise
  source.loop = true
  const foam = context.createBiquadFilter()
  foam.type = 'bandpass'
  foam.frequency.value = frequency
  foam.Q.value = 0.52
  const tide = gain(stereo(sea, pan), 0.059)
  source.connect(foam).connect(tide)
  source.start(0, random(0, 3))
  const drift = context.createOscillator()
  drift.frequency.value = rate
  drift.connect(gain(tide.gain, 0.036))
  drift.connect(gain(foam.frequency, frequency * 0.45))
  drift.start()
}

function setup() {
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
  if (!Audio) return
  context = new Audio()
  master = gain(context.destination, 0)
  // The tail is synthesised once. All pitched sounds share this little room.
  room = gain(master, 0.7)
  const reverb = context.createConvolver()
  reverb.buffer = buffer(1.85, 2, (t) => random(-1, 1) * (1 - t) ** 4)
  room.connect(reverb).connect(gain(master, 0.25))
  noise = buffer(4, 1, () => random(-1, 1))
  sea = gain(master, score[chapter].sea)
  waves(0.089, 370, -0.4)
  waves(0.123, 840, 0.45)
  document.addEventListener('visibilitychange', sync)
}

// Independently damped partials give the attack a brighter tone than the tail.
function pluck(note, time, volume, length, pan = 0) {
  const out = stereo(room, pan)
  const fundamental = hz(note)
  for (const [ratio, strength, decay] of [
    [1, 1, 1],
    [2.002, 0.33, 0.58],
    [3.009, 0.13, 0.29],
    [4.018, 0.048, 0.15],
  ]) {
    const voice = context.createOscillator()
    voice.frequency.value = fundamental * ratio
    const envelope = gain(out, 0)
    const end = time + length * decay
    envelope.gain.setValueAtTime(0, time)
    envelope.gain.linearRampToValueAtTime(volume * strength, time + 0.012)
    envelope.gain.exponentialRampToValueAtTime(0.00001, end)
    voice.connect(envelope)
    voice.start(time)
    voice.stop(end + 0.02)
  }
}

function birdsong(time, amount) {
  const pan = random(-0.85, 0.85)
  const root = random(1430, 2160)
  const contour = Math.random() < 0.5 ? [1, 1.25, 1.1, 1.32] : [1.32, 1.1, 1]
  for (const pitch of contour) {
    const voice = context.createOscillator()
    const envelope = gain(stereo(master, pan), 0)
    const duration = random(0.086, 0.19)
    voice.frequency.setValueAtTime(root * pitch, time)
    voice.frequency.exponentialRampToValueAtTime(root * pitch * 1.18, time + duration * 0.42)
    voice.frequency.exponentialRampToValueAtTime(root * pitch * 0.9, time + duration)
    envelope.gain.setValueAtTime(0, time)
    envelope.gain.linearRampToValueAtTime(random(0.005, 0.012) * amount, time + 0.035)
    envelope.gain.linearRampToValueAtTime(0, time + duration)
    voice.connect(envelope)
    voice.start(time)
    voice.stop(time + duration)
    time += duration + random(0.02, 0.11)
  }
}

function schedule() {
  const now = context.currentTime
  const part = score[chapter]
  if (nextBeat < now) nextBeat = now + 0.03
  while (nextBeat < now + 0.55) {
    const bar = Math.floor(beat / 6)
    const slot = beat % 6
    const chord = chords[part.progression[bar % 8]]
    // Alternate the tune with a quieter answer, then let the shore come forward.
    if (bar % 24 < 16) {
      const pattern = [
        [0, 1, 2, -1, 3, -1],
        [0, -1, 2, 1, -1, 2],
        [0, 1, -1, 3, 2, -1],
      ]
      const degree = pattern[Math.floor(bar / 4) % 3][slot]
      if (degree !== -1) {
        pluck(chord[degree], nextBeat, random(0.068, 0.094), degree ? 2.9 : 4.5, -0.24)
      }
      if (bar % 8 < 4) {
        const symbol = part.melody.split(' ')[bar % 4][slot]
        if (symbol !== '-') pluck(scale[Number(symbol) - 1] + 12, nextBeat + 0.024, 0.075, 3.6, 0.23)
      } else if (slot === 3 && bar % 2 === 0) {
        pluck(chord[3] + 12, nextBeat, 0.044, 3.8, 0.23)
      }
    }
    nextBeat += part.pulse
    beat++
  }
  if (now >= nextBird && part.birds) {
    birdsong(now + 0.05, part.birds)
    nextBird = now + random(12, 31)
  }
}

function sync() {
  if (!context) return
  clearInterval(timer)
  const now = context.currentTime
  if (!enabled || hidden()) {
    master.gain.setTargetAtTime(0, now, 0.025)
    timer = setTimeout(() => {
      if (!enabled || hidden()) context.suspend().catch(() => {})
    }, 150)
    return
  }
  context.resume().catch(() => {})
  master.gain.setTargetAtTime(0.74, now, 0.15)
  nextBeat = Math.max(nextBeat || 0, now + 0.18)
  nextBird = now + random(3, 7)
  schedule()
  timer = setInterval(schedule, 200)
}

export function startAudio() {
  requested = true
  if (!enabled || hidden()) return
  if (context?.state === 'running') return
  try {
    if (!context) setup()
    sync()
  } catch {
    // A browser without audio support should still be able to play every puzzle.
    context?.close().catch(() => {})
    context = undefined
  }
}

export function setSound(value) {
  enabled = Boolean(value)
  if (context) sync()
  else if (enabled && requested) startAudio()
}

export function setChapter(index) {
  if (!Number.isInteger(index) || !score[index] || chapter === index) return
  chapter = index
  beat = 0
  if (context) sea.gain.setTargetAtTime(score[index].sea, context.currentTime, 1.2)
}

const motifs = {
  open: [64, 71],
  close: [67, 60],
  seed: [72, 76, 79],
  note: [67, 74],
  bloom: [60, 67, 72, 76, 79, 84],
  wrong: [62, 60],
  unlock: [60, 64, 67, 72, 79],
  end: [48, 55, 64, 67, 72, 76, 79, 84],
}

export function cue(name, index = 0) {
  if (!context || !enabled || hidden()) return
  const time = context.currentTime + 0.006
  if (name === 'step') {
    if (time - lastStep < 0.23) return
    lastStep = time
    const source = context.createBufferSource()
    source.buffer = noise
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = random(300, 540)
    const foot = gain(master, 0)
    foot.gain.setValueAtTime(0, time)
    foot.gain.linearRampToValueAtTime(0.13, time + 0.016)
    foot.gain.exponentialRampToValueAtTime(0.0001, time + 0.19)
    source.connect(filter).connect(foot)
    source.start(time, random(0, 3), 0.2)
  } else if (name === 'key') {
    pluck(scale[index] ?? 60, time, 0.32, 1.5)
  } else if (Object.hasOwn(motifs, name)) {
    const tune = motifs[name]
    const flourish = tune.length > 3
    tune.forEach((note, i) =>
      pluck(
        note,
        time + i * (flourish ? 0.155 : 0.077),
        flourish ? 0.19 : 0.13,
        flourish ? 3.6 : 0.94,
        (i / tune.length - 0.5) * 0.6
      )
    )
  }
}
