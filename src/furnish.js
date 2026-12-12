import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const ivory = 0xffeac3,
  brass = 0xe9b45d,
  walnut = 0x623826,
  iron = 0x455350
const clay = 0xc86540,
  rim = 0xe18a57,
  soil = 0x633126
const palettes = [
  [0xb37143, 0x326961, 0xfa4263, 0x397592],
  [0x975431, 0x67362e, 0xff9088, 0x497074],
  [0xb2774e, 0x30566d, 0xff7346, 0xdfb060],
  [0xca8751, 0x567546, 0xe6436b, 0xb5c864],
  [0x99552f, 0x354b69, 0xffad8a, 0x568bb2],
  [0x966044, 0x393965, 0xf3b4df, 0x639795],
]
const V = (...values) => new T.Vector3(...values)

// Build in cabinet coordinates, with the drawers opening towards +Z.
// Bake the small parts into one draw per piece of furniture.
export function furnishings(ch, room) {
  const group = new T.Group()
  if (room === 1) return group
  const side = room - 1
  const [oak, paint, rose, glaze] = palettes[ch]
  const parts = []
  function add(g, c, x, y, z) {
    const tint = new T.Color(c)
    const rgb = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    g.deleteAttribute('uv')
    parts.push(g.translate(x, y, z))
  }
  function finish(name, x, z, angle) {
    const mesh = new T.Mesh(mergeGeometries(parts), new T.MeshLambertMaterial({ vertexColors: true }))
    mesh.name = name
    mesh.position.set(x, 0, z)
    mesh.rotation.y = angle
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    parts.length = 0
  }
  function box(c, x, y, z, w, h, d, rot = 0) {
    add(new T.BoxGeometry(w, h, d).rotateY(rot), c, x, y, z)
  }
  function oval(c, x, y, z, w, h, d, rot = 0) {
    add(new T.SphereGeometry(1, 8, 5).scale(w, h, d).rotateY(rot), c, x, y, z)
  }
  function rod(c, a, b, r, t = r) {
    const v = V(...a),
      axis = V(...b).sub(v)
    const geometry = new T.CylinderGeometry(t, r, axis.length(), 9)
    const mid = v.addScaledVector(axis, 0.5)
    geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), axis.normalize()))
    add(geometry, c, mid.x, mid.y, mid.z)
  }
  function turn(c, x, y, z, s, profile) {
    add(
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(s * r, s * h)),
        16
      ),
      c,
      x,
      y,
      z
    )
  }
  function arc(c, x, y, z, r, t, sweep = Math.PI, start = 0) {
    add(new T.TorusGeometry(r, t, 6, 18, sweep).rotateZ(start), c, x, y, z)
  }
  function pots(x, y, z, s, count) {
    turn(clay, x, y, z, s, [
      [0, 0],
      [0.36, 0],
      [0.5, 0.82],
      [0.41, 0.82],
      [0.31, 0.1],
      [0, 0.1],
    ])
    for (let j = 0; j < count; j++) {
      const base = y + s * (0.74 + j * 0.22)
      turn(j % 2 ? clay : rim, x, base, z, s, [
        [0.44, 0],
        [0.54, 0],
        [0.54, 0.17],
        [0.51, 0.2],
        [0.45, 0.2],
        [0.43, 0],
      ])
      if (j === count - 1) oval(soil, x, base + 0.135 * s, z, 0.45 * s, 0.013, 0.45 * s)
    }
  }
  function geranium(x, y, z, s) {
    pots(x, y, z, s, 1)
    const h = y + 1.41 * s
    oval(0x315639, x, h, z, 0.78 * s, 0.63 * s, 0.72 * s)
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4,
        altitude = i / 23,
        r = Math.sqrt(1 - altitude * altitude)
      const lx = x + Math.cos(a) * s * r * 0.62,
        lz = z + Math.sin(a) * s * r * 0.58
      oval(
        [0x456e39, 0x39633c, 0x629046, 0x49783f][i % 4],
        lx,
        h + s * (altitude * 0.7 - 0.11),
        lz,
        0.35 * s,
        0.24 * s,
        0.3 * s,
        a
      )
      if (i % 3 !== 0) continue
      const cx = x + Math.cos(a) * s * 0.84 * r,
        cy = h + s * (altitude * 0.78 + 0.08),
        cz = z + Math.sin(a) * s * 0.8 * r
      for (let k = 0; k < 5; k++) {
        const theta = k * Math.PI * 0.4
        oval(
          rose,
          cx + Math.sin(theta) * 0.11 * s,
          cy + Math.cos(theta) * 0.096 * s,
          cz,
          0.102 * s,
          0.109 * s,
          0.09 * s
        )
      }
      oval(0xffd28d, cx, cy, cz + 0.072 * s, 0.047 * s, 0.047 * s, 0.045 * s)
    }
  }
  function jug(x, y, z, s, c, handle) {
    turn(c, x, y, z, s, [
      [0, 0],
      [0.19, 0],
      [0.19, 0.07],
      [0.295, 0.21],
      [0.325, 0.44],
      [0.29, 0.61],
      [0.142, 0.78],
      [0.14, 0.92],
      [0.177, 0.96],
      [0.17, 0.998],
      [0.125, 0.998],
      [0.108, 0.8],
      [0, 0.75],
    ])
    turn(brass, x, y, z, s, [
      [0.142, 0.86],
      [0.142, 0.9],
    ])
    turn(c === ivory ? glaze : ivory, x, y, z, s, [
      [0.325, 0.47],
      [0.318, 0.495],
    ])
    if (handle) arc(c, x + 0.214 * s, y + 0.644 * s, z, s * 0.185, s * 0.037, Math.PI, -Math.PI / 2)
  }
  function books(x, y, z, count) {
    for (let i = 0; i < count; i++) {
      const a = 0.07 * Math.sin(i * 7 + ch)
      const c = [paint, 0x883735, glaze, walnut][i % 4]
      box(c, x, y + 0.037 + i * 0.074, z, 0.395, 0.074, 0.29, a)
      box(ivory, x, y + 0.037 + i * 0.074, z + 0.006, 0.377, 0.05, 0.287, a)
    }
  }
  // A painted dresser with turned legs and a slatted open base.
  for (const i of [-1, 1]) {
    for (const k of [-1, 1]) {
      turn(oak, 1.124 * i, 0, 0.252 * k, 1, [
        [0.056, 0],
        [0.062, 0.1],
        [0.048, 0.17],
        [0.046, 0.5],
        [0.069, 0.57],
        [0.05, 0.62],
        [0.068, 0.78],
        [0, 0.78],
      ])
      rod(brass, [1.124 * i, 0.54, 0.252 * k], [1.124 * i, 0.565, 0.252 * k], 0.067)
    }
    box(paint, i * 1.067, 1.925, -0.256, 0.092, 2.17, 0.098)
    box(oak, i * 1.067, 2.95, -0.255, 0.118, 0.058, 0.12)
    oval(oak, i * 1.067, 3.04, -0.255, 0.064, 0.077, 0.064)
  }
  for (let i = -2; i <= 2; i++) box(oak, 0, 0.187, 0.114 * i, 2.33, 0.065, 0.105)
  box(walnut, 0, 0.87, 0, 2.37, 0.217, 0.626)
  for (let i = -1; i <= 1; i++) {
    box(paint, 0.778 * i, 0.87, 0.326, 0.753, 0.19, 0.037)
    box(oak, 0.778 * i, 0.87, 0.348, 0.698, 0.146, 0.019)
    for (const k of [-1, 1]) oval(brass, 0.778 * i + k * 0.201, 0.87, 0.373, 0.032, 0.032, 0.029)
  }
  box(oak, 0, 1.005, 0, 2.53, 0.076, 0.724)
  box(walnut, 0, 0.979, 0.365, 2.5, 0.018, 0.012)
  for (const y of [1.91, 2.61]) {
    box(oak, 0, y - 0.037, -0.091, 2.413, 0.074, 0.422)
    box(walnut, 0, y - 0.063, 0.12, 2.404, 0.024, 0.026)
    for (const i of [-1, 1]) {
      rod(brass, [i * 1.066, y - 0.33, -0.2], [i * 1.066, y - 0.076, 0.066], 0.015)
      arc(walnut, i * 1.066, y - 0.125, 0.027, 0.048, 0.013, Math.PI * 2)
    }
  }
  // Nested earthenware, a trug and a brass-handled hand fork.
  pots(-0.84, 0.22, 0, 0.4, 2)
  pots(-0.4, 0.22, 0.08, 0.289, 3)
  turn(oak, 0.65, 0.22, 0, 1, [
    [0.176, 0],
    [0.231, 0.303],
    [0.21, 0.303],
    [0.164, 0.055],
    [0, 0.055],
  ])
  arc(walnut, 0.65, 0.501, 0, 0.218, 0.015)
  for (const y of [0.265, 0.474]) {
    const r = y > 0.4 ? 0.225 : 0.187
    turn(iron, 0.65, y, 0, 1, [
      [r, 0],
      [r + 0.0045, 0.024],
    ])
  }
  const mirror = room === 0 ? 1 : -1
  geranium(-0.861 * mirror, 1.043, 0.03, 0.313)
  pots(0.91 * mirror, 1.043, 0.035, 0.353, 2 + (ch % 2))
  jug(0.441 * mirror, 1.043, -0.068, 0.474, glaze, true)
  const tx = -0.245 * mirror
  pots(tx, 1.043, 0.006, 0.219, 1)
  for (const t of [-1, 1]) {
    const x = tx + 0.086 * t
    rod(walnut, [tx, 1.174, 0], [x, 1.445, 0.033], 0.021, 0.015)
    rod(brass, [x, 1.44, 0.033], [x + 0.011 * t, 1.48, 0.038], 0.02)
    if (t === 1) {
      for (const j of [-1, 0, 1])
        rod(iron, [x + 0.01, 1.47, 0.039], [x + 0.046 + j * 0.037, 1.608, 0.047], 0.01, 0.003)
    } else oval(iron, x - 0.03, 1.538, 0.04, 0.047, 0.085, 0.016)
  }
  // A secateur laid across the counter edge.
  for (const sign of [-1, 1]) {
    rod(0x933d2c, [0.035, 1.067, 0.232], [-0.111, 1.067, 0.232 + 0.05 * sign], 0.013, 0.021)
    rod(iron, [0.035, 1.067, 0.232], [0.167, 1.067, 0.232 - 0.032 * sign], 0.016, 0.004)
  }
  oval(brass, 0.035, 1.083, 0.232, 0.018, 0.009, 0.018)
  for (const [level, y] of [1.91, 2.61].entries()) {
    const direction = (level === 0 ? 1 : -1) * mirror
    if ((ch + room / 2 + level) % 2) books(-0.767 * direction, y, -0.049, 3 + level)
    else geranium(-0.777 * direction, y, -0.047, 0.212)
    jug(-0.297 * direction, y, -0.071, 0.454, ivory, true)
    jug(0.077 * direction, y, -0.064, 0.342, glaze, false)
    if ((ch + level) % 3 === 0) pots(0.511 * direction, y, -0.054, 0.283, 3)
    else jug(0.481 * direction, y, -0.055, 0.51, level ? clay : paint, false)
    jug(0.877 * direction, y, -0.069, 0.361, level ? paint : ivory, false)
  }
  finish('Potting dresser', side * 4.55, -2.926, (-side * Math.PI) / 2)

  // Bentwood chair, or a garden stool bearing a second geranium.
  const low = (ch + room / 2) % 2 === 0
  for (const i of [-1, 1]) {
    for (const k of [-1, 1]) {
      rod(walnut, [i * 0.193, 0.013, k * 0.187], [i * 0.146, 0.51, k * 0.139], 0.022, 0.032)
      rod(brass, [i * 0.193, 0.013, k * 0.187], [i * 0.19, 0.059, k * 0.183], 0.023)
    }
    rod(walnut, [i * 0.18, 0.172, -0.174], [i * 0.18, 0.172, 0.174], 0.018)
    if (!low) rod(walnut, [i * 0.215, 0.525, -0.146], [i * 0.215, 0.969, -0.209], 0.021)
  }
  rod(walnut, [-0.18, 0.172, 0], [0.18, 0.172, 0], 0.016)
  turn(oak, 0, 0.48, 0, 1, [
    [0, 0],
    [0.227, 0],
    [0.25, 0.015],
    [0.25, 0.06],
    [0.236, 0.072],
    [0, 0.072],
  ])
  if (low) geranium(0, 0.552, 0, 0.243)
  else {
    arc(walnut, 0, 0.965, -0.209, 0.215, 0.021)
    for (let i = -2; i <= 2; i++) {
      const x = 0.067 * i
      rod(walnut, [x, 0.516, -0.155], [x, 0.966 + Math.sqrt(0.215 ** 2 - x * x), -0.209], 0.011)
    }
    oval(paint, 0, 0.572, 0.016, 0.216, 0.039, 0.192)
  }
  finish(low ? 'Garden stool' : 'Bentwood chair', side * 3.619, -3.833, -side * 1.07)
  return group
}
