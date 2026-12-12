// Tabletop automata. The models are built in metres, with the tabletop at y=0.
// Each finish is batched separately so the engraved details cost no extra draws.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const tau = 2 * Math.PI
const front = tau / 4
const brass = '#e9b348',
  gold = '#ffe192',
  bronze = '#a45d29',
  copper = '#ce7546'
const oak = '#95502d',
  walnut = '#532b23',
  ebony = '#2c201f',
  ivory = '#fff1cd'
const silver = '#d2e0dd',
  teak = '#c77c45',
  jade = '#197169',
  pine = '#104b49'
const red = '#b73637',
  ink = '#183454',
  aqua = '#55c4ca',
  violet = '#8054ab'
const metal = new Set([gold, brass, bronze, copper, silver])
const V = (x, y, z) => new THREE.Vector3(x, y, z)

export function instrument(id) {
  const parts = new Map()
  let frame = new THREE.Matrix4()
  function tilt(x, y, z, angle, build) {
    const saved = frame
    frame = frame.clone().multiply(new THREE.Matrix4().makeRotationX(angle).setPosition(x, y, z))
    build()
    frame = saved
  }
  function put(c, geometry, x, y, z, rotation) {
    if (rotation) geometry.applyQuaternion(rotation)
    geometry.translate(x, y, z).applyMatrix4(frame)
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.deleteAttribute('uv')
    if (!parts.has(c)) parts.set(c, [])
    parts.get(c).push(g)
  }
  function box(c, x, y, z, w, h, d, bevel = 0) {
    const g = bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new THREE.BoxGeometry(w, h, d)
    put(c, g, x, y, z)
  }
  function ball(c, x, y, z, r, h = r, d = r) {
    put(c, new THREE.SphereGeometry(1, 14, 10).scale(r, h, d), x, y, z)
  }
  function rod(c, a, b, r, top = r, segments = 14) {
    const v = V(...a),
      w = V(...b),
      mid = v.clone().lerp(w, 0.5)
    const dir = w.sub(v)
    const cylinder = new THREE.CylinderGeometry(top, r, dir.length(), segments)
    put(
      c,
      cylinder,
      ...mid.toArray(),
      new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize())
    )
  }
  function post(c, x, y, z, r, h, top = r, segments = 24) {
    put(c, new THREE.CylinderGeometry(top, r, h, segments), x, y, z)
  }
  function turned(c, x, y, z, profile) {
    put(
      c,
      new THREE.LatheGeometry(
        profile.map(([r, h]) => new THREE.Vector2(r, h)),
        28
      ),
      x,
      y,
      z
    )
  }
  function ring(c, x, y, z, r, t = 0.012, pitch = 0) {
    put(c, new THREE.TorusGeometry(r, t, 7, 36).rotateX(pitch), x, y, z)
  }
  function disc(c, x, y, z, r, depth = 0.024) {
    put(c, new THREE.CylinderGeometry(r, r, depth, 36).rotateX(front), x, y, z)
  }
  function plaque(c, x, y, z, points, depth = 0.015) {
    const shape = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)))
    put(c, new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), x, y, z)
  }
  function star(c, x, y, z, r, n = 6) {
    const points = Array.from({ length: n * 2 }, (_, i) => {
      const length = i % 2 ? r * 0.42 : r
      return [length * Math.sin((i * tau) / (2 * n)), length * Math.cos((i * tau) / (2 * n))]
    })
    plaque(c, x, y, z, points, 0.008)
  }
  function plinth(w = 1.25, d = 0.62, finish = walnut) {
    for (const side of [-1, 1]) {
      for (const end of [-1, 1])
        ball(bronze, side * (w / 2 - 0.095), 0.045, end * (d / 2 - 0.09), 0.061, 0.045, 0.061)
      disc(brass, side * (w / 2 - 0.11), 0.109, d / 2 - 0.011, 0.022)
    }
    box(oak, 0, 0.078, 0, w, 0.052, d, 0.018)
    box(finish, 0, 0.118, 0, w - 0.04, 0.061, d - 0.04, 0.01)
    box(brass, 0, 0.152, 0, w - 0.017, 0.018, d - 0.017, 0.008)
    box(finish, 0, 0.174, 0, w, 0.035, d, 0.014)
    box(brass, 0, 0.114, d / 2 - 0.012, 0.246, 0.052, 0.016, 0.006)
    box(bronze, 0, 0.114, d / 2 - 0.002, 0.167, 0.008, 0.004)
  }
  function column(x, z, h, c = walnut) {
    post(c, x, 0.19 + h / 2, z, 0.042, h, 0.033)
    for (const y of [0.19, 0.19 + h - 0.064]) {
      post(bronze, x, y + 0.03, z, 0.058, 0.05)
      post(gold, x, y + 0.054, z, 0.06, 0.012)
    }
    ball(brass, x, 0.19 + h + 0.041, z, 0.045, 0.066, 0.045)
  }
  function clockFace(x, y, z, r, face = ivory, count = 12) {
    disc(bronze, x, y, z, r, r * 0.22)
    disc(face, x, y, z + r * 0.12, r * 0.93, r * 0.04)
    ring(brass, x, y, z + r * 0.14, r * 0.95, r * 0.057)
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count
      const mark = (f) => [x + r * f * Math.sin(a), y + r * f * Math.cos(a), z + r * 0.146]
      rod(face === ivory ? bronze : gold, mark(i % 3 ? 0.72 : 0.61), mark(0.84), r * 0.018, r * 0.018, 6)
    }
  }
  function pointer(x, y, z, r, angle, c = red) {
    rod(c, [x, y, z], [x + Math.sin(angle) * r, y + Math.cos(angle) * r, z], r * 0.079, 0.001)
    ball(brass, x, y, z, r * 0.12)
  }
  function keyboard(count) {
    box(ebony, 0, 0.237, 0.15, 1.03, 0.08, 0.284, 0.018)
    for (let i = 0; i < count; i++) {
      const x = ((i - (count - 1) / 2) * 0.96) / count
      box(ivory, x, 0.28, 0.155, 0.9 / count, 0.054, 0.26, 0.007)
      if (i < count - 1 && ![2, 6].includes(i % 7))
        box(ebony, x + 0.48 / count, 0.329, 0.107, 0.48 / count, 0.05, 0.142, 0.006)
    }
  }

  function sunDial() {
    plinth(1.14, 0.69, pine)
    turned(bronze, 0, 0.19, 0, [
      [0.23, 0],
      [0.22, 0.05],
      [0.13, 0.074],
      [0.085, 0.12],
      [0.06, 0.25],
      [0.09, 0.36],
      [0, 0.36],
    ])
    post(gold, 0, 0.25, 0, 0.17, 0.02)
    for (const side of [-1, 1]) {
      const x = side * 0.49
      column(x, 0, 0.48, jade)
      rod(brass, [x, 0.63, 0], [side * 0.37, 0.63, 0], 0.03)
    }
    tilt(0, 0.639, 0, -0.55, () => {
      clockFace(0, 0, 0, 0.417, jade, 24)
      ring(gold, 0, 0, 0.065, 0.238, 0.007)
      star(brass, 0, 0, 0.068, 0.221, 12)
      disc(gold, 0, 0, 0.082, 0.105)
      for (let i = 0; i < 4; i++) {
        const a = (i * tau) / 4
        ball(red, 0.363 * Math.cos(a), 0.363 * Math.sin(a), 0.065, 0.016)
      }
      // A projecting triangular gnomon casts its own shadow across the face.
      const triangle = new THREE.Shape([
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.17, 0),
        new THREE.Vector2(0, 0.3),
      ])
      put(
        brass,
        new THREE.ExtrudeGeometry(triangle, { depth: 0.022, bevelEnabled: false }).rotateY(-front),
        0.011,
        0,
        0.09
      )
    })
    ball(gold, 0, 1.014, -0.22, 0.04)
  }
  function chimeRack() {
    plinth(1.26, 0.52)
    for (const side of [-1, 1]) column(side * 0.534, -0.05, 0.856)
    box(oak, 0, 1.009, -0.05, 1.255, 0.073, 0.144, 0.019)
    box(brass, 0, 1.047, -0.05, 1.289, 0.019, 0.164, 0.009)
    star(brass, 0, 1.012, 0.025, 0.079)
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.322,
        y = 0.383 + 0.087 * i
      rod(brass, [x, 0.901, -0.05], [x, 0.98, -0.05], 0.01)
      ball(brass, x, 0.893, -0.05, 0.036)
      turned(silver, x, y, -0.05, [
        [0.128, 0.007],
        [0.117, 0.041],
        [0.071, 0.117],
        [0.068, 0.84 - y],
        [0.049, 0.882 - y],
        [0, 0.895 - y],
      ])
      ring(gold, x, y + 0.022, -0.05, 0.125, 0.012, front)
      post(ink, x, y + 0.014, -0.05, 0.115, 0.019)
      ball(brass, x, y - 0.03, -0.05, 0.034)
      post(brass, x, 0.797, -0.05, 0.072, 0.022)
      ring(bronze, x, y + 0.095, -0.05, 0.086, 0.007, front)
    }
    rod(teak, [-0.42, 0.21, 0.167], [0.358, 0.21, 0.136], 0.018)
    ball(red, 0.358, 0.225, 0.136, 0.048)
  }
  function mortar() {
    plinth(1.39, 0.713, jade)
    turned(ivory, 0, 0.19, 0, [
      [0.223, 0],
      [0.225, 0.036],
      [0.174, 0.073],
      [0.267, 0.166],
      [0.327, 0.294],
      [0.337, 0.364],
      [0.304, 0.364],
      [0.269, 0.221],
      [0.174, 0.125],
      [0, 0.119],
    ])
    ring(brass, 0, 0.548, 0, 0.329, 0.018, front)
    ring(jade, 0, 0.462, 0, 0.316, 0.022, front)
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16
      ball(brass, 0.302 * Math.sin(a), 0.423, 0.302 * Math.cos(a), 0.012)
    }
    rod(teak, [-0.065, 0.363, 0], [0.308, 0.882, -0.105], 0.081, 0.045)
    ball(oak, 0.308, 0.882, -0.105, 0.061)
    for (const s of [-1, 1]) {
      const x = s * 0.5,
        y = s < 0 ? 0.655 : 0.552
      turned(s < 0 ? pine : copper, x, 0.19, -0.056, [
        [0.122, 0],
        [0.144, 0.028],
        [0.144, y - 0.309],
        [0.077, y - 0.245],
        [0.077, y - 0.191],
        [0, y - 0.191],
      ])
      post(brass, x, y - 0.01, -0.056, 0.092, 0.025)
      post(teak, x, y + 0.026, -0.056, 0.067, 0.052, 0.078)
      disc(ivory, x, 0.334, 0.083, 0.077, 0.012)
      star(jade, x, 0.334, 0.094, 0.052, 5)
    }
  }
  function organ() {
    plinth(1.33, 0.677)
    box(oak, 0, 0.368, -0.12, 1.08, 0.246, 0.265, 0.026)
    for (const side of [-1, 1]) {
      column(side * 0.568, -0.081, 0.548)
      box(walnut, side * 0.569, 0.308, 0.072, 0.117, 0.238, 0.424, 0.03)
      ball(gold, side * 0.569, 0.339, 0.288, 0.027)
    }
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.111,
        h = 0.69 - Math.abs(i) * 0.085
      post(i % 2 ? brass : silver, x, 0.446 + h / 2, -0.091, 0.052, h)
      post(gold, x, 0.44 + h, -0.091, 0.055, 0.029)
      post(ebony, x, 0.457 + h, -0.091, 0.042, 0.006)
      box(ebony, x, 0.569, -0.04, 0.057, 0.025, 0.009)
      post(bronze, x, 0.524, -0.091, 0.054, 0.036)
    }
    box(walnut, 0, 0.388, 0.046, 1.051, 0.122, 0.104, 0.015)
    box(brass, 0, 0.455, 0.047, 1.095, 0.018, 0.121)
    star(gold, 0, 0.39, 0.104, 0.051)
    keyboard(10)
  }
  function theatre() {
    plinth(1.12, 0.588, pine)
    box(ink, 0, 0.607, -0.143, 0.854, 0.847, 0.114, 0.044)
    for (const s of [-1, 1]) column(0.46 * s, -0.122, 0.867, red)
    box(brass, 0, 1.034, -0.122, 1.029, 0.029, 0.18, 0.013)
    star(gold, 0, 1.097, -0.114, 0.09, 5)
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) - 1) * 0.266,
        y = 0.36 + Math.floor(i / 3) * 0.266
      rod(bronze, [x, y, -0.094], [x, y, 0.094], 0.082, 0.118, 20)
      disc(ebony, x, y, 0.097, 0.117)
      ring(brass, x, y, 0.111, 0.106, 0.014)
      ball(i % 2 ? '#f19838' : '#fff5ae', x, y, 0.113, 0.089, 0.089, 0.043)
      ball(ivory, x - 0.025, y + 0.032, 0.149, 0.016)
    }
  }
  function stringBench() {
    plinth(1.24, 0.654)
    box(walnut, 0, 0.312, -0.124, 0.854, 0.232, 0.19, 0.04)
    tilt(0, 0.535, 0, -0.65, () => {
      box(oak, 0, 0, 0, 1.12, 0.732, 0.174, 0.075)
      box(teak, 0, 0, 0.088, 1.075, 0.699, 0.038, 0.019)
      disc(ebony, 0, 0, 0.112, 0.177, 0.011)
      ring(gold, 0, 0, 0.12, 0.195, 0.012)
      ring(walnut, 0, 0, 0.12, 0.221, 0.006)
      for (const s of [-1, 1]) {
        box(walnut, 0, 0.224 * s, 0.126, 0.673, 0.039, 0.052, 0.012)
        star(brass, s * 0.394, 0, 0.107, 0.103, 8)
      }
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.176
        ball(bronze, x, -0.27, 0.127, 0.031)
        rod(gold, [x, -0.27, 0.155], [x, 0.294, 0.155], 0.008)
        disc(brass, x, 0.291, 0.151, 0.044, 0.079)
        ball(ebony, x, 0.291, 0.21, 0.07, 0.03, 0.022)
      }
    })
  }
  function chart() {
    plinth(1.27, 0.728)
    for (const x of [-0.43, 0.43]) post(oak, x, 0.42, -0.16, 0.047, 0.48)
    tilt(0, 0.48, 0, -0.861, () => {
      box(walnut, 0, 0, 0, 1.196, 0.785, 0.08, 0.033)
      box('#9fd9ce', 0, 0, 0.041, 1.126, 0.701, 0.008)
      for (let i = -2; i <= 2; i++) box(jade, 0, 0.112 * i, 0.046, 1.116, 0.005, 0.003)
      for (let i = -4; i <= 4; i++) box(jade, 0.112 * i, 0, 0.046, 0.005, 0.69, 0.003)
      for (const s of [-1, 1]) {
        rod(ivory, [0.519 * s, -0.353, 0.078], [0.519 * s, 0.353, 0.078], 0.041)
        for (const e of [-1, 1]) ball(brass, 0.519 * s, 0.354 * e, 0.078, 0.042)
      }
      plaque(ivory, 0.087, 0.013, 0.048, [
        [0, 0.335],
        [0.15, 0.335],
        [0.18, 0.22],
        [0.127, 0.144],
        [0.154, 0.018],
        [-0.064, 0.05],
        [-0.015, 0.11],
      ])
      plaque(ivory, 0.403, -0.304, 0.048, [
        [-0.22, 0],
        [0.08, -0.036],
        [0.08, 0.211],
        [0, 0.301],
        [-0.077, 0.18],
        [-0.133, 0.19],
      ])
      clockFace(-0.238, 0, 0.085, 0.212, ink, 16)
      star(gold, -0.238, 0, 0.12, 0.145, 8)
      pointer(-0.238, 0, 0.145, 0.183, 0.495)
      for (const [x, y] of [
        [0.014, 0.241],
        [0.087, -0.193],
        [0.323, -0.087],
      ]) {
        rod(red, [x, y, 0.045], [x, y, 0.091], 0.01)
        ball(red, x, y, 0.101, 0.025)
      }
    })
  }
  function tideTank() {
    plinth(1.25, 0.664, pine)
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.389,
        h = [0.363, 0.233, 0.48][i]
      post('#b5ddd5', x, 0.523, 0, 0.147, 0.632)
      post([aqua, '#257899', copper][i], x, 0.238 + h / 2, 0, 0.15, h)
      for (const y of [0.228, 0.836]) {
        post(bronze, x, y, 0, 0.171, 0.073)
        ring(gold, x, y, 0, 0.168, 0.008, front)
      }
      for (let j = 0; j < 7; j++)
        box(ivory, x, 0.324 + 0.063 * j, 0.152, j % 2 ? 0.037 : 0.074, 0.009, 0.009)
      rod(brass, [x - 0.092, 0.256, 0.123], [x - 0.092, 0.815, 0.123], 0.011)
      post(copper, x, 0.917, 0, 0.036, 0.106)
      ring(red, x, 0.987, 0, 0.113, 0.017, front)
      box(bronze, x, 0.987, 0, 0.213, 0.018, 0.018)
      box(bronze, x, 0.987, 0, 0.018, 0.018, 0.213)
    }
  }
  function signalMast() {
    plinth(1.184, 0.531)
    for (const x of [-0.32, 0.32]) post(brass, x, 0.243, 0, 0.04, 0.125)
    plaque(
      oak,
      0,
      0.29,
      -0.145,
      [
        [-0.432, 0],
        [0.448, 0],
        [0.672, 0.227],
        [-0.65, 0.227],
      ],
      0.29
    )
    box(ink, 0, 0.491, 0, 1.245, 0.069, 0.31, 0.019)
    box(brass, 0, 0.535, 0, 1.317, 0.022, 0.325)
    for (let i = -3; i <= 3; i++) {
      disc(brass, 0.139 * i, 0.389, 0.153, 0.035)
      disc(ink, 0.139 * i, 0.389, 0.166, 0.024, 0.007)
    }
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.381 - 0.095,
        y = 1.14 - Math.abs(i) * 0.14
      rod(oak, [x, 0.53, 0], [x, y, 0], 0.024, 0.013)
      rod(brass, [x - 0.108, y - 0.218, 0], [x + 0.177, y - 0.218, 0], 0.014)
      ball(gold, x, y, 0, 0.032)
      const anchor = i === 0 ? 0.295 : i * 0.599
      rod(ivory, [x, y, 0], [anchor, 0.531, 0], 0.006)
      plaque([red, jade, ink][i + 1], x, y - 0.043, 0, [
        [0, 0],
        [0.256, 0],
        [0.193, -0.072],
        [0.256, -0.144],
        [0, -0.144],
      ])
      star(gold, x + 0.088, y - 0.115, 0.015, 0.048, 4)
    }
  }

  function honeyPress() {
    plinth(1.16, 0.697)
    for (const s of [-1, 1]) column(0.439 * s, 0, 0.717, oak)
    box(oak, 0, 0.9, 0, 1.074, 0.126, 0.21, 0.026)
    box(gold, 0, 0.833, 0, 1.055, 0.012, 0.2)
    post(brass, 0, 0.795, 0, 0.045, 0.586)
    for (let i = 0; i < 6; i++) ring(bronze, 0, 0.631 + i * 0.035, 0, 0.05, 0.009, front + 0.16)
    rod(bronze, [-0.343, 1.07, 0], [0.343, 1.07, 0], 0.026)
    for (const s of [-1, 1]) ball(red, 0.33 * s, 1.07, 0, 0.056)
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16
      post(i % 2 ? oak : teak, 0.265 * Math.cos(a), 0.378, 0.265 * Math.sin(a), 0.055, 0.369, 0.055, 8)
    }
    for (const y of [0.253, 0.507]) post(bronze, 0, y, 0, 0.318, 0.041)
    post(ebony, 0, 0.551, 0, 0.261, 0.011)
    post(brass, 0, 0.585, 0, 0.239, 0.056)
    disc(brass, 0, 0.378, 0.31, 0.102)
    disc(pine, 0, 0.378, 0.324, 0.084, 0.01)
    for (const x of [-0.025, 0.025]) ball(ivory, x, 0.405, 0.337, 0.024, 0.029, 0.009)
    ball(gold, 0, 0.368, 0.337, 0.028, 0.042, 0.016)
    box(ebony, 0, 0.367, 0.352, 0.045, 0.012, 0.006)
  }
  function orchardMaze() {
    plinth(1.35, 0.771, jade)
    for (const x of [-0.5, 0.5]) post(oak, x, 0.434, -0.209, 0.041, 0.49)
    tilt(0, 0.51, 0, -0.692, () => {
      box(oak, 0, 0, 0, 1.276, 0.86, 0.1, 0.034)
      box('#adc771', 0, 0, 0.053, 1.24, 0.831, 0.021)
      for (const s of [-1, 1]) {
        box(brass, s * 0.61, 0, 0.088, 0.027, 0.841, 0.071)
        box(brass, 0, s * 0.41, 0.088, 1.24, 0.027, 0.071)
      }
      for (const [x, y, w, h] of [
        [-0.42, 0.24, 0.06, 0.32],
        [-0.25, 0.11, 0.32, 0.06],
        [-0.12, -0.012, 0.06, 0.26],
        [-0.295, -0.134, 0.399, 0.06],
        [-0.465, -0.209, 0.06, 0.174],
        [-0.046, -0.302, 0.504, 0.06],
        [0.18, -0.209, 0.06, 0.241],
        [0.308, -0.116, 0.25, 0.06],
        [0.418, 0.064, 0.06, 0.394],
        [0.225, 0.236, 0.39, 0.06],
        [0.045, 0.158, 0.06, 0.157],
      ])
        box(pine, x, y, 0.121, w, h, 0.105, 0.02)
      for (const [x, y] of [
        [-0.511, 0.271],
        [-0.279, 0.244],
        [0.264, 0.314],
        [-0.527, 0.011],
        [0.509, 0.014],
        [-0.535, -0.309],
        [-0.266, -0.223],
        [0.445, -0.303],
      ]) {
        rod(walnut, [x, y, 0.061], [x, y, 0.14], 0.022)
        ball('#518739', x, y, 0.178, 0.071)
        ball(red, x + 0.042, y + 0.013, 0.226, 0.025)
      }
      disc(bronze, 0, 0, 0.102, 0.066, 0.078)
      disc(aqua, 0, 0, 0.143, 0.052, 0.009)
    })
  }
  function hiveShutters() {
    plinth(1.048, 0.548)
    box(oak, 0, 0.555, 0, 0.847, 0.735, 0.354, 0.015)
    box(brass, 0, 0.91, 0, 0.949, 0.045, 0.396)
    plaque(
      jade,
      0,
      0.928,
      -0.226,
      [
        [-0.532, 0],
        [0, 0.245],
        [0.532, 0],
      ],
      0.452
    )
    star(gold, 0, 1.027, 0.23, 0.088, 6)
    for (const s of [-1, 1]) {
      rod(brass, [s * 0.527, 0.929, 0.234], [0, 1.174, 0.234], 0.014)
      for (let j = 0; j < 4; j++) box(teak, s * 0.421, 0.292 + j * 0.168, 0, 0.028, 0.145, 0.353, 0.009)
    }
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) - 1) * 0.245,
        y = 0.318 + Math.floor(i / 3) * 0.223
      rod(ebony, [x, y, 0.176], [x, y, 0.214], 0.116, 0.116, 6)
      rod(brass, [x, y, 0.212], [x, y, 0.224], 0.101, 0.101, 6)
      if (i % 3 === 1 || i === 6) {
        rod(pine, [x, y, 0.223], [x, y, 0.24], 0.089, 0.089, 6)
        box(gold, x, y, 0.252, 0.092, 0.017, 0.024)
      } else ball('#ffc231', x, y, 0.224, 0.067, 0.067, 0.021)
    }
  }
  function prismBox() {
    plinth(1.344, 0.683, ink)
    for (const s of [-1, 1]) {
      column(s * 0.509, 0, 0.48, pine)
      rod(brass, [s * 0.418, 0.63, 0], [s * 0.62, 0.63, 0], 0.117)
      rod(ink, [s * 0.329, 0.63, 0], [s * 0.483, 0.63, 0], 0.068)
      rod(gold, [s * 0.34, 0.63, 0], [s * 0.369, 0.63, 0], 0.089)
    }
    post(bronze, 0, 0.267, 0, 0.101, 0.154)
    post(brass, 0, 0.351, 0, 0.294, 0.037)
    // Three facets in blue and aquamarine catch the light inside a gilded cage.
    const corners = [
      [-0.262, 0.378],
      [0.262, 0.378],
      [0, 0.884],
    ]
    plaque(aqua, 0, 0, -0.181, corners, 0.362)
    plaque('#a0eee4', 0, 0, 0.181, [corners[0], corners[2], [-0.117, 0.378]], 0.004)
    plaque('#3195b6', 0, 0, 0.181, [[0.039, 0.378], corners[2], corners[1]], 0.004)
    for (let i = 0; i < 3; i++) {
      const a = corners[i],
        b = corners[(i + 1) % 3]
      for (const z of [-0.185, 0.185]) rod(gold, [...a, z], [...b, z], 0.012)
      rod(brass, [...a, -0.185], [...a, 0.185], 0.017)
    }
    star(ivory, 0, 0.54, 0.19, 0.068, 4)
    for (let i = 0; i < 5; i++) {
      disc(brass, (i - 2) * 0.204, 0.236, 0.256, 0.062, 0.06)
      disc([red, brass, jade, aqua, violet][i], (i - 2) * 0.204, 0.236, 0.294, 0.042)
    }
  }
  function camera() {
    plinth(1.019, 0.754)
    for (const s of [-1, 1]) {
      box(brass, 0.333 * s, 0.22, 0, 0.039, 0.062, 0.675)
      box(oak, 0.333 * s, 0.328, -0.192, 0.094, 0.209, 0.094, 0.012)
      disc(brass, s * 0.333, 0.289, 0.304, 0.058, 0.082)
    }
    box(oak, 0, 0.676, -0.214, 0.82, 0.71, 0.159, 0.036)
    box(brass, 0, 0.676, -0.134, 0.755, 0.66, 0.026, 0.008)
    for (let i = 0; i < 6; i++) {
      const r = 0.689 - i * 0.038,
        z = -0.091 + 0.046 * i
      box(i % 2 ? walnut : ebony, 0, 0.676, z, r, r - 0.086, 0.052, 0.016)
      box('#712d2a', 0, 0.676, z + 0.014, r + 0.045, r - 0.041, 0.017, 0.008)
    }
    box(oak, 0, 0.651, 0.181, 0.575, 0.682, 0.071, 0.018)
    box(teak, 0, 0.682, 0.219, 0.527, 0.584, 0.018, 0.008)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) disc(gold, s * 0.225, 0.68 + t * 0.25, 0.235, 0.018)
    disc(brass, 0, 0.677, 0.283, 0.211, 0.121)
    disc(ebony, 0, 0.677, 0.34, 0.184, 0.079)
    ring(brass, 0, 0.677, 0.379, 0.179)
    ball(ink, 0, 0.677, 0.373, 0.144, 0.144, 0.031)
    ball(aqua, -0.036, 0.724, 0.4, 0.031, 0.016, 0.004)
    for (const s of [-1, 1]) post(brass, s * 0.171, 1.075, -0.204, 0.023, 0.095)
    rod(walnut, [-0.186, 1.114, -0.204], [0.186, 1.114, -0.204], 0.039)
  }
  function dyeVats() {
    plinth(1.411, 0.636)
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.449,
        pigment = [ink, red, ivory][i]
      post(bronze, x, 0.242, 0, 0.13, 0.105, 0.087)
      turned(copper, x, 0.291, 0, [
        [0.08, 0],
        [0.173, 0.069],
        [0.2, 0.177],
        [0.19, 0.309],
        [0.157, 0.34],
        [0.17, 0.366],
        [0.149, 0.368],
        [0.144, 0.318],
        [0, 0.318],
      ])
      post(pigment, x, 0.631, 0, 0.154, 0.014)
      ring(brass, x, 0.659, 0, 0.163, 0.012, front)
      ring(bronze, x, 0.455, 0, 0.198, 0.013, front)
      disc(gold, x, 0.529, 0.197, 0.077, 0.022)
      disc(pigment, x, 0.529, 0.213, 0.056, 0.016)
      rod(teak, [x, 0.628, 0.061], [x + 0.143, 0.956, -0.165], 0.019)
      ball(oak, x + 0.143, 0.956, -0.165, 0.027)
      for (const side of [-1, 1]) ring(brass, x + 0.16 * side, 0.548, 0, 0.056, 0.013)
    }
  }
  function moonClock() {
    plinth(1.283, 0.578, ink)
    box(walnut, 0, 0.412, 0, 0.982, 0.418, 0.329, 0.032)
    disc(ink, 0, 0.694, 0, 0.45, 0.319)
    ring(brass, 0, 0.694, 0.16, 0.435, 0.017)
    for (const s of [-1, 1]) column(0.529 * s, 0, 0.44, ink)
    clockFace(0, 0.697, 0.179, 0.392, ink, 24)
    disc(brass, 0, 0.697, 0.25, 0.209)
    disc(ivory, 0, 0.697, 0.266, 0.196)
    disc(pine, 0.067, 0.72, 0.281, 0.155)
    star(gold, 0.095, 0.749, 0.296, 0.067, 4)
    pointer(0, 0.697, 0.307, 0.274, 0.617, gold)
    pointer(0, 0.697, 0.324, 0.203, -1.288, copper)
    for (let i = -2; i <= 2; i++) star(gold, 0.192 * i, 0.255, 0.18, 0.047, 4)
  }
  function orrery() {
    plinth(1.08, 0.703, ink)
    turned(brass, 0, 0.19, 0, [
      [0.27, 0],
      [0.269, 0.029],
      [0.118, 0.072],
      [0.081, 0.118],
      [0.044, 0.14],
      [0.027, 0.505],
      [0, 0.505],
    ])
    for (const [r, h, theta, size, c] of [
      [0.237, 0.785, 2.718, 0.044, jade],
      [0.308, 0.792, 5.56, 0.061, violet],
      [0.413, 0.683, 0.418, 0.067, red],
      [0.532, 0.631, 3.451, 0.102, '#559cd1'],
    ]) {
      tilt(0, h, 0, -0.387, () => {
        // Elliptical brass carriers hold the planets above the central spindle.
        put(brass, new THREE.TorusGeometry(r, 0.009, 7, 50).rotateX(front).scale(1, 1, 0.551), 0, 0, 0)
        const x = r * Math.cos(theta),
          z = r * 0.551 * Math.sin(theta)
        rod(bronze, [0, 0, 0], [x, 0, z], 0.012)
        ball(c, x, 0, z, size)
        if (c === red) ring(brass, x, 0, z, 0.11, 0.011, front - 0.41)
      })
    }
    ball('#ffc447', 0, 0.747, 0, 0.159)
    ring(brass, 0, 0.749, 0, 0.162, 0.007, front)
    ring(gold, 0, 0.749, 0, 0.372, 0.011, 0.202)
    star(gold, 0, 1.104, -0.073, 0.074, 4)
  }
  function starAtlas() {
    plinth(1.252, 0.709, ink)
    for (const x of [-0.443, 0.443]) post(oak, x, 0.466, -0.131, 0.042, 0.543)
    tilt(0, 0.624, 0, -0.469, () => {
      box(walnut, 0, 0, 0, 1.183, 0.882, 0.097, 0.043)
      box(gold, 0, 0, 0.052, 1.137, 0.838, 0.026, 0.013)
      box(ink, 0, 0, 0.066, 1.11, 0.812, 0.021, 0.01)
      ring(brass, 0, 0, 0.081, 0.369, 0.008)
      ring(bronze, 0, 0, 0.081, 0.249, 0.004)
      const points = [
        [-0.232, 0.137],
        [-0.063, 0.255],
        [0.076, 0.073],
        [0.294, 0.095],
        [0.101, -0.099],
        [0.163, -0.251],
        [-0.091, -0.165],
        [-0.258, -0.058],
      ]
      points.forEach(([x, y], i) => {
        if (i) rod(silver, [...points[i - 1], 0.088], [x, y, 0.088], 0.005)
        star(gold, x, y, 0.089, i % 2 ? 0.046 : 0.039, 4)
      })
      for (const s of [-1, 1]) {
        for (let i = -1; i <= 1; i++) {
          disc(bronze, 0.462 * s, i * 0.226, 0.093, 0.059)
          star(ivory, 0.462 * s, i * 0.226, 0.109, 0.041, 5)
        }
        for (let i = 0; i < 15; i++) {
          const x = s * (0.336 * Math.abs(Math.cos(i * 17))),
            y = 0.351 * Math.sin(i * 12)
          ball(ivory, x, y, 0.081, 0.007)
        }
      }
    })
  }

  const models = [
    sunDial,
    chimeRack,
    mortar,
    organ,
    theatre,
    stringBench,
    chart,
    tideTank,
    signalMast,
    honeyPress,
    orchardMaze,
    hiveShutters,
    prismBox,
    camera,
    dyeVats,
    moonClock,
    orrery,
    starAtlas,
  ]
  const group = new THREE.Group()
  const build = models[id]
  build()
  group.name = build.name
  for (const [color, batch] of parts) {
    const geometry = mergeGeometries(batch)
    const material = new THREE.MeshStandardMaterial({
      color,
      metalness: metal.has(color) ? 0.23 : 0,
      roughness: metal.has(color) ? 0.39 : 0.68,
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
  return group
}
