import * as T from 'three'

const pi = Math.PI
const walnut = 0x723e2b,
  burled = 0x995333,
  oak = 0xba7043,
  edge = 0xd58a52,
  recess = 0x49291f,
  shadow = 0x563127,
  gold = 0xe6ac55,
  gilt = 0xffda87
const bindings = [
  0x87402f, 0x496660, 0x88924f, 0xb74933, 0x334c59, 0xb97945, 0x586a3d, 0x642d2e, 0x83745a, 0xe0ac70,
  0x903f3d, 0xa56035, 0x5c3b2c, 0x7d4e39, 0xb76440,
]

// The leadwork is drawn in the local coordinates of the tall lancet. No external
// textures are needed and both lights share a single translucent-looking design.
function leadedGlass(lantern) {
  const canvas = document.createElement('canvas')
  canvas.width = 480
  canvas.height = 1280
  const pen = canvas.getContext('2d')
  pen.scale(2, 2)
  const lead = '#544646',
    rim = lantern ? '#78b9c7' : '#92cbc4'
  const petal = lantern ? '#8189e0' : '#ef8173',
    blush = lantern ? '#cda4ec' : '#fecb91'
  const pane = lantern ? '#d0f2ff' : '#fff3c8'
  pen.lineJoin = 'round'
  pen.lineCap = 'round'
  function shape(path, color, width = 2) {
    pen.fillStyle = color
    pen.fill(path)
    pen.lineWidth = width
    pen.strokeStyle = lead
    pen.stroke(path)
  }
  function path(d, c, w) {
    shape(new Path2D(d), c, w)
  }
  function circle(x, y, r, c, w) {
    const p = new Path2D()
    p.arc(x, y, r, 0, 2 * pi)
    shape(p, c, w)
  }
  function diamond(x, y, r, c) {
    path(
      'M' + x + ' ' + (y - r) + ' l' + r + ' ' + r + ' -' + r + ' ' + r + ' -' + r + ' -' + r + ' Z',
      c,
      1.6
    )
  }
  function lancet(k) {
    const p = new Path2D()
    p.moveTo(k, 640 - k)
    p.lineTo(k, 141)
    p.quadraticCurveTo(k, 64 + k, 120, k * 1.25)
    p.quadraticCurveTo(240 - k, 64 + k, 240 - k, 141)
    p.lineTo(240 - k, 640 - k)
    p.closePath()
    return p
  }
  shape(lancet(1), lead)
  for (const [d, c] of [
    [6, rim],
    [15, '#f9db8f'],
    [22, pane],
  ])
    shape(lancet(d), c)
  pen.save()
  pen.clip(lancet(22))
  // Quarrels of opal glass, each tinted slightly differently.
  const colours = lantern
    ? ['#ddf7ff', '#d4e8ff', '#fff5da', '#dcfcff']
    : ['#fff5cc', '#fffae3', '#ddf8f2', '#fff1bd']
  for (let row = -1; row < 29; row++) {
    for (let col = -1; col < 6; col++) {
      const x = col * 48 + (row % 2) * 24,
        y = row * 24
      pen.beginPath()
      pen.moveTo(x, y - 24)
      pen.lineTo(x + 24, y)
      pen.lineTo(x, y + 24)
      pen.lineTo(x - 24, y)
      pen.closePath()
      pen.fillStyle = colours[(row * 7 + col * 11 + 20) % 4]
      pen.fill()
      pen.strokeStyle = '#9f987e'
      pen.lineWidth = 1.1
      pen.stroke()
    }
  }
  pen.restore()
  for (const s of [-1, 1])
    for (let i = 0; i < 10; i++) diamond(120 + s * 105, 153 + 50 * i, 7, i % 2 ? petal : rim)
  for (let i = 0; i < 8; i++) diamond(36 + i * 24, 610, 11, i % 2 ? rim : '#ffce70')
  function flower(x, y, r, petals) {
    pen.save()
    pen.translate(x, y)
    pen.scale(r / 30, r / 30)
    for (let i = 0; i < petals; i++) {
      pen.rotate((2 * pi) / petals)
      path('M0 0 Q-17 -20 0 -31 Q17 -20 0 0Z', i % 2 ? blush : petal, 1.6)
    }
    circle(0, 0, 9, '#ffc449', 2)
    circle(-2, -2, 3, '#fff3ac', 1)
    pen.restore()
  }
  // A crown of faceted glass, a painted urn and the living vine above it.
  circle(120, 123, 74, rim, 3)
  circle(120, 123, 62, '#fff3c6', 3)
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    diamond(120 + Math.sin(a) * 56, 123 + Math.cos(a) * 56, 7, i % 2 ? petal : '#64afbe')
  }
  flower(120, 123, 49, 10)
  for (let j = 0; j < 3; j++) {
    pen.save()
    pen.translate(120, 516 - 106 * j)
    pen.scale(j % 2 ? -1 : 1, 1)
    path('M-3 2 C47 -46 -50 -78 -3 -109 L4 -109 C-40 -66 54 -45 3 2Z', '#a6bd5d', 2)
    for (const s of [-1, 1]) {
      pen.save()
      pen.scale(s, 1)
      pen.translate(0, s < 0 ? -10 : 0)
      path('M4 -28 Q54 -32 70 -72 Q73 -14 4 -28Z', s > 0 ? '#68b99b' : '#aac967')
      path('M2 -28 Q33 -48 70 -72 Q25 -77 2 -28Z', s > 0 ? '#bcdb76' : '#74bf9e')
      path('M3 -36 Q36 -41 51 -87 Q42 -41 3 -32Z', '#91ab5c', 1.4)
      pen.restore()
    }
    flower(45, -87, 18 + j * 2, 6)
    flower(-48, -24, 14, 6)
    pen.restore()
  }
  path('M64 511 H176 L152 571 H88Z', '#f0b375', 3)
  path('M53 501 H187 L179 518 H61Z', '#ffdc8a', 3)
  path('M89 571 H151 L169 586 H71Z', '#ffda89', 3)
  flower(120, 544, 20, 8)
  diamond(120, 37, 13, petal)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function library(ch) {
  const room = new T.Group(),
    lantern = ch === 4
  room.name = lantern ? 'Lantern gallery' : 'Music library'
  const enamel = lantern ? 0x245568 : 0x843a32
  let seed = 43017 + ch
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const batches = new Map(),
    temp = new T.Object3D()
  const shapes = {
    block: new T.BoxGeometry(),
    rod: new T.CylinderGeometry(1, 1, 1, 10),
    ball: new T.SphereGeometry(1, 10, 7),
    spindle: new T.LatheGeometry(
      [
        [0.043, 0],
        [0.043, 0.072],
        [0.025, 0.109],
        [0.022, 0.198],
        [0.048, 0.249],
        [0.043, 0.31],
        [0.023, 0.36],
        [0.027, 0.492],
        [0.04, 0.529],
        [0.04, 0.563],
      ].map((p) => new T.Vector2(...p)),
      8
    ),
  }
  // Coordinates are expressed in a wall's own frame. Positive depth always
  // points into the room and the rear and side millwork share the same tools.
  const wall = new T.Matrix4()
  function place(type, c, x, y, z, w, h, d, a = 0, rx = 0) {
    temp.position.set(x, y, z)
    temp.rotation.set(rx, 0, a)
    temp.scale.set(w, h, d)
    temp.updateMatrix()
    if (!batches.has(type)) batches.set(type, [])
    batches.get(type).push([temp.matrix.clone().premultiply(wall), c])
  }
  const box = (...a) => place('block', ...a)
  const ball = (c, x, y, z, r, h = r, d = r) => place('ball', c, x, y, z, r, h, d)
  function join(c, x, y, u, v, z, w, d) {
    box(c, (x + u) / 2, (y + v) / 2, z, Math.hypot(u - x, v - y) + 0.006, w, d, Math.atan2(v - y, u - x))
  }
  function arc(c, x, y, z, w, h, t, d, n = 24) {
    for (let i = 0; i < n; i++) {
      const a = (i * pi) / n,
        b = ((i + 1) * pi) / n
      join(
        c,
        x + w * Math.cos(a),
        y + h * Math.sin(a),
        x + w * Math.cos(b),
        y + h * Math.sin(b),
        z,
        t,
        d
      )
    }
  }
  function panel(x, y, z, w, h) {
    box(walnut, x, y, z, w, h, 0.055)
    box(oak, x, y, z + 0.022, w - 0.09, h - 0.087, 0.037)
    box(shadow, x, y, z + 0.038, w - 0.142, h - 0.14, 0.026)
    box(burled, x, y, z + 0.05, w - 0.193, h - 0.184, 0.029)
  }
  function pier(x, z, h) {
    box(walnut, x, h * 0.5, z, 0.193, h, 0.177)
    box(oak, x, h * 0.5, z + 0.075, 0.115, h, 0.048)
    for (const s of [-1, 1]) box(edge, x + s * 0.071, h * 0.5, z + 0.086, 0.018, h, 0.034)
    for (const y of [0.148, h - 0.147]) {
      box(burled, x, y, z, 0.241, 0.277, 0.206)
      for (const k of [-1, 1]) box(edge, x, y + k * 0.115, z, 0.267, 0.043, 0.222)
    }
    box(gold, x, h - 0.262, z + 0.11, 0.189, 0.017, 0.011)
  }
  function row(x, y, z, w, h) {
    let left = x - w / 2 + 0.026
    const end = x + w / 2 - 0.022
    const tilted = rand() < 0.45,
      stack = rand() < 0.18
    const gap = stack ? 0.374 : tilted ? 0.156 : 0.014
    let colour = bindings[Math.floor(rand() * bindings.length)]
    let height = h * (0.62 + 0.31 * rand())
    while (left < end - gap - 0.054) {
      const spine = Math.min(0.062 + rand() * 0.077, end - gap - left)
      if (rand() < 0.66) {
        colour = bindings[Math.floor(rand() * bindings.length)]
        height = h * (0.59 + 0.35 * rand())
      }
      const centre = left + spine / 2,
        face = z - rand() * 0.043
      box(colour, centre, y + height / 2, face - 0.117, spine - 0.006, height, 0.234)
      // Short stamped bands break up the spines without illegible lettering.
      if (rand() < 0.47) {
        box(
          rand() < 0.66 ? gold : edge,
          centre,
          y + height * 0.76,
          face + 0.002,
          spine - 0.009,
          0.015,
          0.006
        )
        if (rand() < 0.75)
          box(shadow, centre, y + height * 0.675, face + 0.002, spine - 0.009, 0.024, 0.006)
        if (rand() < 0.4) box(gold, centre, y + 0.036, face + 0.002, spine - 0.009, 0.009, 0.006)
      }
      left += spine
    }
    if (stack) {
      const n = 2 + Math.floor(rand() * 3)
      for (let j = 0; j < n; j++) {
        const cx = end - 0.188 + rand() * 0.029
        box(
          bindings[(j * 3 + n) % bindings.length],
          cx,
          y + 0.036 + j * 0.073,
          z - 0.13,
          0.313,
          0.069,
          0.217
        )
        box(0xe0b475, cx, y + 0.036 + j * 0.073, z - 0.023, 0.281, 0.041, 0.009)
      }
    } else if (tilted) box(colour, end - 0.087, y + h * 0.374, z - 0.12, 0.069, h * 0.727, 0.227, -0.31)
  }
  function clock(x, y, z, w) {
    box(oak, x, y + 0.024, z - 0.103, 0.421, 0.047, 0.247)
    for (const s of [-1, 1]) {
      box(edge, x + s * 0.149, y + 0.104, z - 0.101, 0.047, 0.16, 0.095)
      for (let i = 0; i < 4; i++) {
        const cx = x + s * (w / 2 - 0.302) + 0.027 * Math.sin(i * 1.9)
        box(bindings[2 * i + 1], cx, y + 0.036 + i * 0.067, z - 0.136, 0.386, 0.064, 0.228)
        box(0xf0c795, cx, y + 0.036 + i * 0.067, z - 0.023, 0.365, 0.042, 0.008)
      }
    }
    place('rod', gold, x, y + 0.179, z - 0.076, 0.144, 0.147, 0.144, 0, pi / 2)
    place('rod', 0xffe1a3, x, y + 0.179, z + 0.002, 0.119, 0.018, 0.119, 0, pi / 2)
    join(recess, x, y + 0.179, x + 0.044, y + 0.261, z + 0.017, 0.011, 0.012)
    join(recess, x, y + 0.179, x - 0.063, y + 0.211, z + 0.017, 0.013, 0.012)
    ball(walnut, x, y + 0.179, z + 0.028, 0.014)
  }
  function bookcase(x, y, z, w, h, count, ornament = false) {
    box(recess, x, y + h / 2, z - 0.292, w, h, 0.074)
    for (const s of [-1, 1]) {
      box(walnut, x + s * (w / 2 - 0.041), y + h / 2, z - 0.144, 0.082, h, 0.348)
      box(oak, x + s * (w / 2 - 0.041), y + h / 2, z + 0.026, 0.05, h, 0.037)
    }
    const spacing = h / count
    for (let j = 0; j < count; j++) {
      const shelf = y + j * spacing
      box(burled, x, shelf + 0.029, z - 0.137, w, 0.056, 0.367)
      box(edge, x, shelf + 0.043, z + 0.048, w, 0.017, 0.012)
      if (ornament && j === 2) clock(x, shelf + 0.059, z, w)
      else row(x, shelf + 0.059, z, w - 0.143, spacing - 0.055)
    }
    box(oak, x, y + h, z - 0.106, w + 0.061, 0.073, 0.342)
    box(shadow, x, y + h - 0.064, z + 0.033, w, 0.051, 0.034)
  }
  function fitCases(x, z, w, h = 2.939, ornament = false) {
    panel(x, 0.273, z, w, 0.442)
    box(walnut, x, 0.069, z - 0.049, w + 0.048, 0.111, 0.219)
    bookcase(x, 0.485, z, w, h - 0.529, h > 3 ? 8 : 6, ornament)
  }
  function stainedPane(x, mat) {
    const z = -4.895
    box(recess, x, 2.072, z, 1.406, 4.144, 0.127)
    const pane = new T.Mesh(new T.PlaneGeometry(1.234, 3.291), mat)
    pane.position.set(x, 2.34, z + 0.111)
    if (x < 0) pane.scale.x = -1
    room.add(pane)
    for (const side of [-1, 1]) {
      const px = x + side * 0.65
      box(edge, px, 1.936, z + 0.112, 0.087, 2.581, 0.126)
      box(gilt, px - side * 0.037, 1.936, z + 0.18, 0.021, 2.603, 0.017)
      for (let j = 0; j < 16; j++) {
        const xAt = (t) => x + side * 0.651 * (1 - t * t)
        const yAt = (t) => 3.235 + 0.797 * (1.17 * t - 0.17 * t * t)
        const a = j / 16,
          b = (j + 1) / 16
        join(oak, xAt(a), yAt(a), xAt(b), yAt(b), z + 0.126, 0.077, 0.154)
        join(
          gilt,
          xAt(a) - side * 0.028,
          yAt(a) - 0.024,
          xAt(b) - side * 0.028,
          yAt(b) - 0.024,
          z + 0.206,
          0.018,
          0.019
        )
      }
    }
    panel(x, 0.339, z + 0.167, 1.289, 0.572)
    box(oak, x, 0.632, z + 0.122, 1.481, 0.123, 0.352)
    box(gold, x, 0.683, z + 0.145, 1.48, 0.029, 0.354)
  }
  const glass = new T.MeshBasicMaterial({
    map: leadedGlass(lantern),
    alphaTest: 0.45,
    side: T.DoubleSide,
    color: new T.Color(1.43, 1.35, 1.15),
  })
  const centre = 1.675
  box(walnut, 0, 0.417, -4.894, 3.492, 0.834, 0.173)
  for (let j = -1; j <= 1; j++) panel(j * 1.103, 0.418, -4.758, 1.08, 0.677)
  box(edge, 0, 0.869, -4.807, 3.603, 0.12, 0.365)
  box(walnut, 0, 4.049, -4.871, 9.965, 0.241, 0.237)
  box(edge, 0, 3.944, -4.741, 3.586, 0.083, 0.085)
  // Elliptical fanlight, with two slim uprights framing the distant skyline.
  arc(oak, 0, 3.244, -4.792, centre, 0.731, 0.132, 0.24)
  arc(gilt, 0, 3.246, -4.662, centre - 0.053, 0.668, 0.029, 0.036)
  box(burled, 0, 3.241, -4.795, 3.383, 0.078, 0.126)
  box(gold, 0, 3.271, -4.729, 3.399, 0.018, 0.022)
  for (const s of [-1, 1]) {
    box(walnut, s * 3.323, 2.04, -4.933, 3.316, 4.08, 0.116)
    box(oak, s * 1.05, 2.071, -4.836, 0.041, 2.324, 0.091)
    for (let i = 1; i <= 3; i++) {
      const a = (i * pi) / 8
      join(edge, 0, 3.242, s * centre * Math.sin(a), 3.243 + 0.706 * Math.cos(a), -4.783, 0.037, 0.087)
    }
    // Carved spandrels fill the two corners above the fan.
    for (let j = 0; j < 26; j++) {
      const t = (j + 0.5) / 26,
        h = 0.736 * (1 - Math.sqrt(1 - t * t))
      box(walnut, s * centre * t, 3.983 - h * 0.5, -4.916, 0.066, h + 0.056, 0.084)
    }
    stainedPane(s * 2.524, glass)
    pier(s * 1.784, -4.623, 4.067)
    pier(s * 3.305, -4.623, 4.067)
    fitCases(s * 3.979, -4.523, 1.199, 3.973)
    box(walnut, s * 4.768, 2.055, -4.867, 0.459, 4.11, 0.123)
  }
  ball(gold, 0, 3.278, -4.72, 0.106, 0.111, 0.057)
  // A rolling library ladder leans up to the rail of the last bay.
  const ladder = lantern ? 3.955 : -3.955
  for (const s of [-1, 1]) {
    const x = ladder + 0.242 * s
    place('block', edge, x, 1.735, -4.317, 0.065, 3.399, 0.077, 0, -0.073)
    place('rod', gold, x, 0.119, -4.199, 0.052, 0.085, 0.052, 0, pi / 2)
    ball(gold, x, 3.431, -4.442, 0.049)
  }
  for (let j = 0; j < 12; j++) {
    const y = 0.245 + 0.272 * j
    box(oak, ladder, y, -4.19 - 0.073 * y, 0.477, 0.052, 0.07)
  }

  function gallery() {
    const depth = 1.431
    box(walnut, 0, 3.112, depth / 2, 8.235, 0.209, depth)
    box(oak, 0, 3.137, depth, 8.294, 0.153, 0.093)
    box(edge, 0, 3.231, depth, 8.31, 0.051, 0.121)
    box(shadow, 0, 3.039, depth, 8.298, 0.053, 0.069)
    for (let j = -24; j <= 24; j++) {
      const x = j * 0.167
      if (j % 8) {
        place('spindle', burled, x, 3.251, depth, 1, 1, 1)
        box(oak, x, 3.294, depth, 0.094, 0.082, 0.094)
        box(edge, x, 3.789, depth, 0.084, 0.058, 0.084)
      } else {
        box(walnut, x, 3.548, depth, 0.14, 0.654, 0.124)
        box(oak, x, 3.866, depth, 0.166, 0.079, 0.138)
        ball(edge, x, 3.936, depth, 0.069, 0.081, 0.068)
        box(gold, x, 3.81, depth, 0.15, 0.028, 0.131)
      }
    }
    box(burled, 0, 3.851, depth, 8.182, 0.1, 0.13)
    box(edge, 0, 3.909, depth, 8.189, 0.027, 0.135)
  }
  for (const side of [-1, 1]) {
    wall.makeRotationY((-side * pi) / 2).setPosition(side * 5, 0, 0)
    // The upper bookcases step down with the roof pitch.
    box(walnut, 0, 3.607, 0.18, 9.333, 1.301, 0.142)
    for (let i = -3; i <= 3; i++) {
      const x = i * 1.219,
        h = 2.485 - Math.abs(x) * 0.42
      bookcase(x, 3.22, 0.534, 1.225, h, Math.max(2, Math.floor(h / 0.373)))
      for (const s of [-1, 1]) {
        const top = 6.14 - Math.abs(x + s * 0.314) * 0.418
        box(walnut, x + s * 0.314, (top + 3.81) / 2, 0.054, 0.648, top - 3.8, 0.105)
      }
    }
    for (const s of [-1, 1]) {
      fitCases(s * 2.182, 0.501, 1.32, 2.939, s === side && side === (lantern ? -1 : 1))
      fitCases(s * 3.538, 0.501, 1.357)
      pier(s * 1.468, 0.5, 2.966)
      box(burled, s * 2.845, 1.507, 0.574, 0.103, 2.975, 0.091)
      box(oak, s * 2.986, 2.95, 0.324, 3.206, 0.1, 0.619)
      join(oak, s * 1.501, 2.77, s * 0.943, 3.033, 0.543, 0.099, 0.157)
      box(walnut, s * 1.392, 2.934, 0.513, 0.076, 0.218, 0.14)
      // Thin returns hide the cut ends when approaching from the side rooms.
      box(burled, s * 1.379, 1.411, 0.323, 0.039, 2.769, 0.539)
      for (let j = 0; j < 4; j++) box(oak, s * 1.352, 1.447, 0.226 + j * 0.11, 0.035, 2.556, 0.027)
      box(walnut, s * 4.236, 1.511, 0.358, 0.053, 2.958, 0.393)
    }
    box(walnut, 0, 2.971, 0.331, 2.873, 0.108, 0.624)
    box(edge, 0, 2.921, 0.595, 2.936, 0.045, 0.071)
    box(enamel, 0, 2.997, 0.638, 2.887, 0.075, 0.022)
    gallery()
  }
  for (const [type, matrices] of batches) {
    const mesh = new T.InstancedMesh(shapes[type], new T.MeshLambertMaterial(), matrices.length)
    matrices.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, new T.Color(color))
    })
    mesh.castShadow = true
    mesh.receiveShadow = true
    room.add(mesh)
  }
  return room
}
