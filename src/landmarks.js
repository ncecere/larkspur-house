// Each view beyond the windows is batched into a coloured facade, optional
// illuminated details, and (at the mill) one independent set of sails.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const pi = Math.PI
const stone = 0xe9b981,
  cream = 0xffe7b8,
  white = 0xfff1cd,
  gold = 0xe4ad48,
  brick = 0xad5338
const shadow = 0x9c654a,
  tile = 0xcd5d38,
  darkTile = 0x98382b,
  slate = 0x3d5b68
const glass = 0x578399,
  forest = 0x2d6150,
  ink = 0x253748,
  ruby = 0xc44030,
  oakColor = 0x78432c

export function landmark(ch) {
  const group = new T.Group(),
    facade = [],
    lamps = [],
    sails = []
  let random = 18353 + ch
  const rand = () => (random = (Math.imul(random, 1664525) + 1013904223) >>> 0) / 4294967296
  function part(color, geometry, x, y, z, batch = facade) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.translate(x, y, z)
    g.deleteAttribute('uv')
    const colors = new Float32Array(g.attributes.position.count * 3)
    const c = new T.Color(color)
    for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    batch.push(g)
  }
  function box(c, x, y, z, w, h, d, a = 0, batch) {
    part(c, new T.BoxGeometry(w, h, d).rotateZ(a), x, y, z, batch)
  }
  function pole(c, x, y, z, r, h, top = r, n = 16, batch) {
    part(c, new T.CylinderGeometry(top, r, h, n), x, y, z, batch)
  }
  function blob(c, x, y, z, w, h, d) {
    part(c, new T.DodecahedronGeometry(1).scale(w, h, d), x, y, z)
  }
  function disk(c, x, y, z, r, batch) {
    part(c, new T.CylinderGeometry(r, r, 0.045, 32).rotateX(pi / 2), x, y, z, batch)
  }
  // A square frustum with an independent width and depth, also used for ridges.
  function roof(c, x, y, z, w, d, h, ridgeW = 0.01, ridgeD = 0.01) {
    const g = new T.BoxGeometry(1, h, 1)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const top = p.getY(i) > 0
      p.setX(i, p.getX(i) * (top ? ridgeW : w))
      p.setZ(i, p.getZ(i) * (top ? ridgeD : d))
    }
    g.computeVertexNormals()
    part(c, g, x, y + h / 2, z)
  }
  function cypress(x, z, h) {
    pole(shadow, x, h * 0.25, z, 0.14, h * 0.5)
    blob(forest, x, h * 0.58, z, 0.51, h * 0.48, 0.52)
    blob(0x4c824c, x + 0.086, h * 0.677, z, 0.42, h * 0.398, 0.45)
    blob(0x7b9e52, x + 0.12, h * 0.772, z, 0.272, h * 0.3, 0.29)
  }
  function casement(x, y, z, w, h, trim = white, window = glass) {
    box(shadow, x, y - 0.04, z, w + 0.19, h + 0.23, 0.1)
    box(trim, x, y, z + 0.044, w + 0.127, h + 0.125, 0.094)
    box(window, x, y, z + 0.1, w, h, 0.036)
    box(slate, x, y + h * 0.34, z + 0.124, w, h * 0.31, 0.021)
    box(trim, x, y, z + 0.14, 0.045, h, 0.044)
    for (const n of [-0.19, 0.19]) box(trim, x, y + n * h, z + 0.14, w, 0.04, 0.044)
    box(trim, x, y - h * 0.5 - 0.045, z + 0.086, w + 0.27, 0.091, 0.176)
    box(trim, x, y + h * 0.5 + 0.102, z + 0.081, w + 0.219, 0.1, 0.159)
  }
  function arch(x, y, z, w, h, c, trim, lit = false) {
    const r = w * 0.5
    disk(trim, x, y + h - r, z, r + 0.12)
    box(trim, x, y + (h - r) * 0.5, z, w + 0.24, h - r, 0.065)
    disk(c, x, y + h - r, z + 0.041, r, lit ? lamps : facade)
    box(c, x, y + (h - r) * 0.5, z + 0.041, w, h - r, 0.04, 0, lit ? lamps : facade)
    box(trim, x, y - 0.016, z, w + 0.329, 0.099, 0.18)
  }
  function house() {
    box(stone, 0, 2.386, -0.413, 11.4, 4.772, 3.34)
    for (const y of [0.32, 2.398, 4.658]) {
      box(shadow, 0, y - 0.13, -0.413, 11.56, 0.151, 3.51)
      box(cream, 0, y, -0.413, 11.659, 0.158, 3.573)
    }
    roof(tile, 0, 4.76, -0.398, 11.93, 3.964, 1.622, 9.15, 0.105)
    box(darkTile, 0, 6.391, -0.398, 9.27, 0.146, 0.185)
    for (const s of [-1, 1]) {
      for (const dx of [2.126, 3.457, 4.8]) {
        for (const y of [1.36, 3.557]) casement(s * dx, y, 1.27, 0.76, 1.313)
      }
      for (const dx of [2.481, 4.636]) {
        const x = s * dx
        box(brick, x, 6.243, -0.596, 0.614, 1.951, 0.741)
        box(cream, x, 7.139, -0.596, 0.779, 0.184, 0.87)
        for (const k of [-1, 1]) pole(darkTile, x + k * 0.151, 7.366, -0.596, 0.112, 0.332, 0.131)
      }
      for (const dx of [2.969, 4.152]) {
        const x = s * dx
        box(stone, x, 5.124, 0.984, 0.831, 0.775, 0.638)
        casement(x, 5.199, 1.29, 0.418, 0.574)
        roof(darkTile, x, 5.581, 0.984, 1.046, 0.913, 0.451, 0.043, 0.913)
      }
      for (let i = 0; i < 11; i++)
        box(cream, s * 5.586, 0.267 + i * 0.412, 1.311, i % 2 ? 0.25 : 0.46, 0.286, 0.137)
      // Rose canes climb the corner quoins and spill over the top storey.
      for (let i = 0; i < 34; i++) {
        const x = s * (5.626 + Math.sin(i * 0.72) * 0.115 - Math.max(i - 24, 0) * 0.127)
        const y = 0.54 + Math.min(i, 25) * 0.151 + rand() * 0.216
        blob(rand() < 0.6 ? 0x4c8042 : 0x70944b, x, y, 1.498, 0.246, 0.26, 0.222)
        if (i % 2)
          blob(rand() < 0.5 ? 0xe96d71 : 0xffaaa2, x - 0.075, y + 0.097, 1.669, 0.124, 0.117, 0.121)
      }
      cypress(s * 6.267, 0.676, 4.499)
    }
    // Projecting portico, fluted stone piers and a round attic window.
    box(stone, 0, 2.467, 1.456, 2.997, 4.934, 0.727)
    for (const s of [-1, 1]) {
      box(cream, s * 1.377, 2.494, 1.857, 0.204, 4.988, 0.163)
      pole(white, s * 1.067, 1.375, 2.199, 0.18, 2.401, 0.136)
      for (const y of [0.184, 2.534]) box(cream, s * 1.067, y, 2.199, 0.421, 0.291, 0.422)
      casement(s * 0.644, 3.768, 1.817, 0.721, 1.228)
    }
    arch(0, 0.175, 1.876, 1.271, 2.292, forest, cream)
    for (const s of [-1, 1]) box(0x20493d, s * 0.28, 1.068, 1.95, 0.428, 1.421, 0.044)
    disk(gold, 0, 1.224, 2.009, 0.086)
    box(cream, 0, 0.089, 2.14, 2.751, 0.178, 0.698)
    box(shadow, 0, 2.685, 2.095, 3.3, 0.186, 0.711)
    box(cream, 0, 2.804, 2.091, 3.37, 0.155, 0.8)
    box(cream, 0, 4.986, 1.831, 3.415, 0.228, 0.533)
    roof(tile, 0, 5.01, 0.747, 3.826, 3.045, 1.344, 0.045, 3.045)
    // Set the pale gable just proud of the tiles.
    roof(cream, 0, 5.085, 2.287, 3.476, 0.103, 1.185, 0.02, 0.103)
    disk(shadow, 0, 5.493, 2.351, 0.334)
    disk(white, 0, 5.493, 2.381, 0.286)
    disk(glass, 0, 5.493, 2.412, 0.219)
    box(white, 0, 5.493, 2.443, 0.04, 0.443, 0.021)
    box(white, 0, 5.493, 2.443, 0.443, 0.04, 0.021)
    for (const s of [-1, 1]) box(white, s * 0.948, 5.679, 2.364, 2.348, 0.129, 0.14, s * -0.62)
    box(cream, 0, 5.041, 2.315, 3.818, 0.124, 0.265)
    pole(cream, 0, 6.643, -0.44, 0.537, 0.922, 0.537, 8)
    for (let i = -1; i <= 1; i++) box(slate, i * 0.274, 6.718, 0.087, 0.118, 0.51, 0.05)
    pole(slate, 0, 7.413, -0.44, 0.713, 0.781, 0.105, 8)
    pole(gold, 0, 8.004, -0.44, 0.048, 0.533)
    blob(gold, 0, 8.251, -0.44, 0.106, 0.106, 0.106)
  }
  function chapel() {
    box(0xcd966c, 0, 1.851, -0.812, 10.28, 3.702, 2.96)
    roof(slate, 0, 3.704, -0.812, 10.68, 3.277, 1.889, 10.68, 0.076)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = s * (2.149 + i * 1.135)
        arch(x, 0.918, 0.716, 0.662, 2.237, ink, cream)
        box(stone, x, 1.84, 0.791, 0.052, 1.831, 0.074)
        disk(gold, x, 2.729, 0.799, 0.127)
        box(stone, x + s * 0.596, 1.9135, 0.816, 0.173, 3.827, 0.502)
      }
      cypress(5.979 * s, -0.735, 5.917)
    }
    box(0xc58b61, 0, 3.765, 0.489, 3.276, 7.53, 3.011)
    for (const y of [3.395, 5.303, 7.493]) {
      box(shadow, 0, y - 0.118, 0.493, 3.495, 0.214, 3.175)
      box(cream, 0, y, 0.493, 3.6, 0.151, 3.37)
    }
    for (const s of [-1, 1]) {
      for (const z of [-0.893, 1.948]) {
        const x = 1.498 * s
        box(stone, x, 3.835, z, 0.364, 7.67, 0.399)
        box(cream, x, 7.783, z, 0.46, 0.29, 0.531)
        roof(slate, x, 7.918, z, 0.498, 0.498, 0.785)
      }
      for (let i = 0; i < 2; i++) {
        const x = (0.286 + 0.568 * i) * s
        arch(x, 3.795, 2.064, 0.324, 1.196, ink, cream)
        for (let j = 0; j < 4; j++) box(slate, x, 3.954 + j * 0.183, 2.112, 0.328, 0.061, 0.07)
      }
    }
    arch(0, 0.102, 2.057, 1.545, 2.847, 0x583427, cream)
    box(0x9a6642, 0, 1.212, 2.116, 0.061, 2.248, 0.023)
    disk(cream, 0, 6.418, 2.051, 1.012)
    disk(gold, 0, 6.418, 2.09, 0.926)
    disk(ink, 0, 6.418, 2.13, 0.849)
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6
      box(white, 0.706 * Math.sin(a), 6.418 + 0.706 * Math.cos(a), 2.163, 0.052, 0.149, 0.055, -a)
    }
    box(gold, 0.146, 6.678, 2.218, 0.067, 0.706, 0.053, -0.512)
    box(gold, -0.218, 6.481, 2.248, 0.526, 0.075, 0.052, -0.274)
    disk(white, 0, 6.418, 2.291, 0.094)
    roof(slate, 0, 7.597, 0.478, 2.921, 2.885, 1.843, 0.132, 0.119)
    pole(gold, 0, 9.624, 0.478, 0.03, 0.633)
    box(gold, 0, 9.723, 0.478, 0.404, 0.052, 0.052)
  }
  function lighthouse() {
    const x = 0.527
    for (let i = 0; i < 21; i++) {
      const s = 0.461 + rand() * 0.71
      blob(
        i % 2 ? 0x697b7b : 0x889182,
        rand() * 11 - 5.5,
        s * 0.54,
        rand() * 1.96 - 0.65,
        s,
        s * 0.535,
        s
      )
    }
    box(white, -3.22, 1.218, -0.687, 4.512, 2.435, 2.553)
    roof(tile, -3.22, 2.431, -0.687, 4.883, 3.064, 1.038, 4.883, 0.056)
    box(brick, -4.66, 3.396, -0.793, 0.498, 1.484, 0.558)
    box(cream, -4.66, 4.115, -0.793, 0.568, 0.135, 0.655)
    for (const dx of [-4.666, -3.283, -1.908]) casement(dx, 1.49, 0.652, 0.609, 0.928)
    for (let i = 0; i < 5; i++) {
      pole(
        i % 2 ? ruby : white,
        x,
        0.683 + i * 1.366,
        0,
        1.718 - i * 0.131,
        1.366,
        1.718 - (i + 1) * 0.131,
        24
      )
      arch(x, 0.368 + i * 1.366, 1.701 - i * 0.131, 0.326, 0.705, ink, stone)
    }
    pole(slate, x, 6.856, 0, 1.147, 0.309, 1.519, 24)
    pole(white, x, 7.044, 0, 1.559, 0.115, 1.559, 24)
    for (let i = 0; i < 20; i++) {
      const a = (i * pi) / 10
      pole(slate, x + 1.447 * Math.sin(a), 7.394, 1.447 * Math.cos(a), 0.031, 0.643)
    }
    part(slate, new T.TorusGeometry(1.447, 0.047, 6, 32).rotateX(pi / 2), x, 7.697, 0)
    pole(ruby, x, 7.341, 0, 0.923, 0.481)
    pole(0xffe89a, x, 8.083, 0, 0.824, 0.976, 0.824, 16, lamps)
    for (let i = 0; i < 10; i++) {
      const a = (i * pi) / 5
      pole(slate, x + 0.841 * Math.sin(a), 8.078, 0.841 * Math.cos(a), 0.049, 1.061)
    }
    pole(slate, x, 8.637, 0, 1.01, 0.165)
    pole(ruby, x, 9.004, 0, 1.079, 0.671, 0.199)
    pole(gold, x, 9.481, 0, 0.041, 0.508)
    blob(gold, x, 9.759, 0, 0.109, 0.109, 0.109)
    cypress(3.316, -1.294, 3.919)
    cypress(4.001, -1.168, 2.907)
  }
  function mill() {
    pole(cream, 0, 3.016, 0, 2.029, 6.032, 1.366, 24)
    pole(brick, 0, 0.437, 0, 2.173, 0.874, 2.049, 24)
    pole(slate, 0, 6.059, 0, 1.601, 0.26)
    pole(darkTile, 0, 6.667, 0, 1.642, 1.063, 0.523)
    pole(slate, 0, 7.236, 0, 0.531, 0.092)
    pole(gold, 0, 7.58, 0, 0.036, 0.734)
    box(ruby, 0.249, 7.791, 0, 0.492, 0.261, 0.047)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const x = s * (3.437 + j * 1.059)
        cypress(x, -0.936, j ? 4.263 : 3.008)
      }
    }
    arch(0, 0.066, 2.183, 1.037, 1.888, forest, white)
    for (const s of [-1, 1]) disk(gold, s * 0.137, 1.06, 2.271, 0.061)
    casement(0, 3.659, 1.707, 0.516, 0.753)
    pole(oakColor, 0, 2.337, 0, 2.314, 0.196)
    for (let i = 0; i < 24; i++) {
      const angle = (i * pi) / 12
      pole(oakColor, 2.274 * Math.sin(angle), 2.76, 2.274 * Math.cos(angle), 0.034, 0.827)
    }
    part(oakColor, new T.TorusGeometry(2.274, 0.047, 6, 28).rotateX(pi / 2), 0, 3.113, 0)
    part(shadow, new T.CylinderGeometry(0.27, 0.27, 0.958).rotateX(pi / 2), 0, 5.84, 1.743)
    disk(brick, 0, 5.84, 2.332, 0.319)
    disk(gold, 0, 5.84, 2.385, 0.181)
    for (let j = 0; j < 4; j++) {
      const angle = (j * pi) / 2
      const blade = (c, x, y, z, w, h, d) =>
        box(
          c,
          x * Math.cos(angle) - y * Math.sin(angle),
          x * Math.sin(angle) + y * Math.cos(angle),
          z,
          w,
          h,
          d,
          angle,
          sails
        )
      blade(oakColor, 0, 2.014, 0, 0.158, 4.029, 0.143)
      blade(white, 0.351, 2.622, 0, 0.633, 2.678, 0.035)
      blade(shadow, 0.678, 2.613, 0.017, 0.056, 2.745, 0.071)
      for (let k = 0; k < 8; k++) blade(shadow, 0.345, 1.286 + k * 0.382, 0.04, 0.746, 0.056, 0.061)
    }
  }
  function pagoda() {
    roof(0x768657, 0, 0, 0, 11.659, 4.933, 1.789, 4.89, 3.969)
    box(stone, 0, 1.772, 0, 5.517, 0.427, 4.177)
    for (let i = 0; i < 3; i++) {
      const w = 4.671 - i * 0.845,
        y = 1.96 + i * 2.079
      box(cream, 0, y + 0.634, 0, w, 1.269, 2.94)
      box(ruby, 0, y + 0.117, 0, w + 0.726, 0.198, 3.449)
      for (let j = -2; j <= 2; j++) {
        const x = j * w * 0.201
        box(slate, x, y + 0.73, 1.536, w * 0.154, 0.959, 0.093)
        for (let k = -1; k <= 1; k++) box(gold, x + k * w * 0.038, y + 0.73, 1.586, 0.024, 0.959, 0.034)
        box(gold, x, y + 0.873, 1.592, w * 0.154, 0.033, 0.039)
      }
      for (const s of [-1, 1]) {
        for (let j = 0; j < 3; j++) pole(ruby, s * (0.5 - j * 0.204) * w, y + 0.714, 1.659, 0.082, 1.38)
        for (let j = 0; j < 6; j++)
          box(ruby, s * (w + 0.497) * j * 0.095, y + 0.364, 1.747, 0.052, 0.5, 0.047)
        const x = s * (w * 0.5 + 0.682)
        pole(ink, x, y + 1.101, 1.964, 0.024, 0.877)
        part(
          0xffb340,
          new T.SphereGeometry(0.196, 12, 8).scale(0.84, 1.291, 0.84),
          x,
          y + 0.847,
          1.964,
          lamps
        )
        pole(ruby, x, y + 0.623, 1.964, 0.115, 0.081)
        for (const z of [-1.902, 1.902]) {
          box(slate, x, y + 1.419, z, 0.844, 0.182, 0.373, s * 0.537)
          box(gold, x, y + 1.49, z, 0.854, 0.057, 0.382, s * 0.537)
          blob(gold, x + s * 0.383, y + 1.714, z, 0.112, 0.128, 0.104)
        }
      }
      box(ruby, 0, y + 0.572, 1.791, w + 0.634, 0.068, 0.069)
      box(0x842f21, 0, y + 1.216, 0, w + 0.831, 0.224, 3.896)
      box(gold, 0, y + 1.336, 0, w + 1.111, 0.052, 4.176)
      roof(slate, 0, y + 1.357, 0, w + 1.366, 4.28, 0.245, w - 0.17, 3.548)
      roof(
        0x2f4657,
        0,
        y + 1.602,
        0,
        w - 0.17,
        3.548,
        i === 2 ? 0.788 : 0.526,
        i === 2 ? 0.066 : w - 0.798,
        i === 2 ? 0.076 : 2.851
      )
    }
    pole(gold, 0, 8.908, 0, 0.084, 1.137, 0.017)
    for (let i = 0; i < 4; i++) pole(gold, 0, 8.559 + i * 0.182, 0, 0.241 - i * 0.046, 0.081)
    for (const s of [-1, 1]) {
      pole(shadow, s * 4.852, 1.681, 0.216, 0.216, 3.354)
      for (let j = 0; j < 14; j++) {
        const x = s * (4.767 + rand() * 2.154 - 0.94)
        blob(j % 2 ? 0xf5928a : 0xffb6a2, x, 3.022 + rand() * 1.595, rand() - 0.36, 0.893, 0.785, 0.859)
      }
    }
  }
  function castle() {
    const wall = 0x45577c,
      roofColor = 0x253755,
      dusk = 0x6276a3,
      amber = 0xffd889
    disk(0xfff2c8, 4.29, 8.125, -2.32, 1.453, lamps)
    for (const [x, y, r] of [
      [3.754, 8.618, 0.304],
      [4.183, 8.904, 0.126],
      [4.847, 7.579, 0.211],
      [4.539, 7.196, 0.093],
    ])
      disk(0xefe2b6, x, y, -2.274, r, lamps)
    box(wall, 0, 1.706, 0, 9.078, 3.412, 2.787)
    box(dusk, 0, 3.427, 0, 9.235, 0.245, 2.994)
    for (let j = -8; j <= 8; j++) box(wall, j * 0.516, 3.668, 1.32, 0.317, 0.481, 0.275)
    box(0x314263, -0.553, 3.089, -0.501, 4.817, 6.177, 2.88)
    roof(roofColor, -0.553, 6.156, -0.501, 5.02, 3.166, 1.627, 3.269, 0.036)
    for (let j = -3; j <= 3; j++)
      arch(-0.543 + j * 0.599, 4.508, 0.985, 0.231, 0.882, j % 3 ? amber : ink, dusk, !!(j % 3))
    arch(0, 0.116, 1.484, 1.697, 2.798, ink, dusk)
    for (const [x, z, h, r] of [
      [-4.548, 1.05, 4.629, 0.766],
      [-2.914, 1.05, 5.417, 0.711],
      [-1.723, -1.172, 7.166, 1.069],
      [1.823, 0.993, 6.425, 0.82],
      [4.484, 0.933, 4.083, 0.881],
    ]) {
      pole(wall, x, h * 0.5, z, r, h, r, 12)
      pole(dusk, x, h - 0.133, z, r + 0.078, 0.271, r + 0.103, 12)
      pole(roofColor, x, h + r * 1.075, z, r + 0.242, r * 2.185, 0.043, 12)
      pole(gold, x, h + r * 2.185 + 0.151, z, 0.026, 0.431)
      box(ruby, x + 0.212, h + r * 2.185 + 0.263, z, 0.44, 0.173, 0.063)
      for (let j = 0; j < 2; j++)
        arch(x, h - 1.698 - j * 1.61, z + r + 0.041, 0.238, 0.811, amber, dusk, true)
    }
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const x = s * (5.131 + j * 0.537)
        for (let k = 0; k < 3; k++)
          pole(0x1a4050, x, 1.146 + k * 0.939, 1.014, 0.759 - k * 0.097, 2.29, 0.015, 8)
      }
  }
  const build = [house, chapel, lighthouse, mill, pagoda, castle][ch]
  build()
  group.name = build.name
  function batch(name, geometry, unlit = false) {
    if (!geometry.length) return
    const Material = unlit ? T.MeshBasicMaterial : T.MeshLambertMaterial
    const mesh = new T.Mesh(mergeGeometries(geometry), new Material({ vertexColors: true }))
    mesh.name = name
    group.add(mesh)
    return mesh
  }
  batch('buildings', facade)
  batch('lights', lamps, true)
  const rotor = batch('sails', sails)
  if (rotor) {
    rotor.position.set(0, 5.84, 2.21)
    rotor.rotation.z = 0.56
  }
  return group
}
