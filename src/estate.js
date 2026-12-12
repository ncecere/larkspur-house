import { glazing } from './windows.js'
import { wisteria } from './wisteria.js'
import { library } from './library.js'
import { furnishings } from './furnish.js'
import * as T from 'three'
import { landmark } from './landmarks.js'
import early from '../assets/plates-0.webp'
import late from '../assets/plates-1.webp'
import { plants, chapters } from './story.js'
import { instrument } from './instruments.js'

const tau = Math.PI * 2
const greens = [0x497b45, 0x65934a, 0x7caa50, 0x396c48, 0x91b957]
const blooms = [0xfff2ce, 0xf7909a, 0xd75975, 0xb49fef, 0xffc84c]
const cream = 0xffedca,
  gold = 0xdca253,
  wood = 0x975735,
  dark = 0x653d2e,
  terra = 0xcb7146
const themes = [
  [0x547569, 0x72a89b, 0xd8b999, 0xe7d5ba],
  [0x743e35, 0xd5806b, 0xb77c48, 0xd5a66d],
  [0x366679, 0x85b8c1, 0xc39668, 0xd6b189],
  [0x648056, 0xc7a275, 0xd5aa80, 0xe5bd90],
  [0x435774, 0x7995b8, 0xc8b6a5, 0xf4e2c9],
  [0x344168, 0x8c90b0, 0x887f95, 0xb8afbd],
]
export const roomX = (r) => (r - 1) * 10
export const roomAt = (x) => (x < -5 ? 0 : x > 5 ? 2 : 1)
export function dispose(root) {
  const meshes = new Set(),
    mats = new Set()
  root.traverse((o) => {
    if (o.geometry) meshes.add(o.geometry)
    if (o.material) for (const m of [].concat(o.material)) mats.add(m)
    if (o.isInstancedMesh) o.dispose()
  })
  for (const g of meshes) g.dispose()
  for (const m of mats) {
    m.map?.dispose()
    m.dispose()
  }
  root.clear()
}
export function estate(ch, save) {
  const scene = new T.Scene(),
    obstacles = [],
    items = [],
    growth = [],
    alive = []
  const manor = landmark(ch),
    sails = manor.getObjectByName('sails')
  manor.position.set(0, 0, -15.5)
  scene.add(manor)
  const [trim, paint, tile, lightTile] = themes[ch],
    night = ch === 5,
    garden = ch === 3 || night,
    house = ch === 1 || ch === 4
  if (house) {
    scene.add(library(ch))
    for (const sign of [-1, 1]) {
      const spill = new T.PointLight(0xffcf89, 9, 6)
      spill.position.set(sign * 2.5, 2.5, -3.77)
      scene.add(spill)
    }
  }
  if (ch === 0) scene.add(wisteria())
  let seed = 339 + ch * 873
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const pick = (arr) => arr[Math.floor(rand() * arr.length)]
  const geos = {
    box: new T.BoxGeometry(),
    leaf: new T.SphereGeometry(1, 6, 4),
    ball: new T.SphereGeometry(1, 12, 8),
    shrub: new T.DodecahedronGeometry(1, 0),
    tree: new T.DodecahedronGeometry(1, 1),
    pole: new T.CylinderGeometry(1, 1, 1, 12),
    pot: new T.CylinderGeometry(1, 0.72, 1, 14),
    cone: new T.ConeGeometry(1, 1, 10),
    bud: new T.IcosahedronGeometry(1),
  }
  const batches = new Map(),
    temp = new T.Object3D()
  function shape(type, x, y, z, w, h, d, c, rz = 0, ry = 0, rx = 0, shadow = true) {
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    temp.rotation.set(rx, ry, rz, 'YXZ')
    temp.updateMatrix()
    const key = type + shadow
    if (!batches.has(key)) batches.set(key, { geo: geos[type], shadow, list: [] })
    batches.get(key).list.push([temp.matrix.clone(), c])
  }
  const box = (...args) => shape('box', ...args)
  const ball = (...args) => shape('ball', ...args)
  const rod = (x, y, z, r, h, c, rz = 0, rx = 0) => shape('pole', x, y, z, r, h, r, c, rz, 0, rx)
  const leaf = (...args) => shape('leaf', ...args)
  const block = (x, z, w, d) => obstacles.push({ x, z, w: w / 2, d: d / 2 })
  function finish() {
    for (const { geo, shadow, list } of batches.values()) {
      const mesh = new T.InstancedMesh(geo, new T.MeshLambertMaterial(), list.length)
      list.forEach(([matrix, c], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, new T.Color(c))
      })
      mesh.castShadow = shadow
      mesh.receiveShadow = true
      scene.add(mesh)
    }
    batches.clear()
  }
  function label(txt, x, y, z, w, h, rot = 0, bg = '#244d43', fg = '#fff2c6') {
    const cv = document.createElement('canvas')
    cv.width = 512
    cv.height = 128
    const ctx = cv.getContext('2d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 512, 128)
    ctx.strokeStyle = fg
    ctx.lineWidth = 3
    ctx.strokeRect(8, 8, 496, 112)
    ctx.font = '600 60px Cormorant, Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = fg
    ctx.fillText(txt, 256, 83, 462)
    const map = new T.CanvasTexture(cv)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    m.position.set(x, y, z)
    m.rotation.y = rot
    scene.add(m)
  }
  function mark(kind, id, name, x, y, z, room) {
    items.push({ kind, id, name, at: new T.Vector3(x, y, z), room })
  }
  const sky = night ? 0x6477a8 : ch === 4 ? 0xffdcc1 : 0xc4dfef
  scene.background = new T.Color(sky)
  scene.fog = new T.FogExp2(sky, night ? 0.035 : 0.035)
  const hemi = new T.HemisphereLight(
    night ? 0xbccfff : 0xfff9ee,
    night ? 0xc6979a : 0xffdac3,
    night ? 1.19 : house ? 0.78 : 1.02
  )
  const sun = new T.DirectionalLight(
    night ? 0xa7caff : ch === 4 ? 0xffcb89 : 0xffefd4,
    night ? 1.6 : 4.9
  )
  sun.position.set(7, ch === 0 ? 13 : 10, -20)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 20, bottom: -20, near: 0.2, far: 55 })
  sun.shadow.normalBias = 0.022
  sun.shadow.bias = -0.00013
  scene.add(hemi, sun)
  for (const x of [-10, 0, 10]) {
    const windowLight = new T.PointLight(
      night ? 0x94c8ff : 0xffdfaa,
      night ? 9 : house ? 36 : 19,
      10,
      1.74
    )
    windowLight.position.set(x, 2.95, -3.85)
    scene.add(windowLight)
  }
  // Cloud banks and islands, seen through the windows and from the terrace.
  box(0, -2, 0, 210, 0.4, 210, night ? 0x385f89 : 0x42adbb, 0, 0, 0, false)
  box(0, -1.1, 0, 40, 2, 37, 0x949957)
  box(0, -0.08, 0, 40, 0.15, 37, 0x94b960)
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * tau,
      x = Math.cos(a) * 49,
      z = Math.sin(a) * 45
    if (i % 8 < 5)
      shape(
        'tree',
        x,
        -3,
        z,
        6 + rand() * 10,
        4 + rand() * 7,
        8,
        pick([0x709778, 0x568681, 0x93ad82]),
        0,
        0,
        0,
        false
      )
    if (i % 5 === 0)
      for (let j = 0; j < 6; j++)
        shape(
          'tree',
          x + j * 2,
          8 + rand() * 3,
          z,
          3 + rand() * 4,
          2 + rand() * 2,
          4,
          night ? 0x998fab : 0xfffefa,
          0,
          0,
          0,
          false
        )
  }
  if (night)
    for (let i = 0; i < 270; i++)
      shape(
        'bud',
        rand() * 100 - 50,
        10 + rand() * 35,
        rand() * 100 - 50,
        0.085,
        0.085,
        0.085,
        0xffeeaf,
        0,
        0,
        0,
        false
      )
  // A soft contact shadow grounds small objects even when the sun is behind a wall.
  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = shadowCanvas.height = 96
  const ctx = shadowCanvas.getContext('2d')
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  gradient.addColorStop(0, '#361811b0')
  gradient.addColorStop(0.48, '#3618116b')
  gradient.addColorStop(1, '#36181100')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 96, 96)
  const shadowMap = new T.CanvasTexture(shadowCanvas)
  const contacts = []
  function shade(x, y, z, w, d) {
    contacts.push(
      new T.Matrix4()
        .makeRotationX(-Math.PI / 2)
        .scale(new T.Vector3(w, d, 1))
        .setPosition(x, y, z)
    )
  }
  const frames = []
  const prints = new T.TextureLoader().load(ch < 3 ? early : late, () =>
    frames.forEach((map) => {
      map.image = prints.image
      map.needsUpdate = true
    })
  )
  function print(x, z, sign, id) {
    const map = new T.Texture()
    map.colorSpace = T.SRGBColorSpace
    map.repeat.set(1 / 3, 1 / 3)
    map.offset.set((id % 3) / 3, (2 - Math.floor((id % 9) / 3)) / 3)
    frames.push(map)
    const frame = new T.Mesh(
      new T.PlaneGeometry(1.01, 1.09),
      new T.MeshBasicMaterial({ map, color: 0xffedcc })
    )
    frame.position.set(x + 0.205 * sign, 2.34, z)
    frame.rotation.y = (sign * Math.PI) / 2
    scene.add(frame)
  }
  function pot(x, y, z, s, c = terra) {
    shape('pot', x, y + s * 0.46, z, s * 0.59, s * 0.92, s * 0.59, c)
    rod(x, y + s * 0.86, z, s * 0.64, s * 0.18, c)
    rod(x, y + s * 0.97, z, s * 0.53, s * 0.05, 0x533932)
    rod(x, y + s * 0.72, z, s * 0.568, s * 0.044, cream)
  }
  function bush(x, y, z, s, flowers = false) {
    shape('shrub', x, y, z, s, s * 0.87, s, pick(greens))
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8,
        b = 0.3 + rand() * 0.52
      shape(
        'shrub',
        x + Math.sin(a) * s * b,
        y + s * rand() * 0.68,
        z + Math.cos(a) * s * b,
        s * 0.61,
        s * 0.55,
        s * 0.61,
        pick(greens)
      )
      if (flowers)
        shape(
          'bud',
          x + Math.sin(a) * s * b * 1.4,
          y + s * (0.76 + rand() * 0.38),
          z + Math.cos(a) * s * b * 1.4,
          s * 0.17,
          s * 0.14,
          s * 0.17,
          pick(blooms)
        )
    }
  }
  function palm(x, y, z, s) {
    pot(x, y, z, s)
    for (let j = 0; j < 17; j++) {
      const a = j * 2.4,
        l = (0.55 + rand() * 0.7) * s,
        tilt = 0.22 + j * 0.068
      leaf(
        x + Math.cos(a) * l * Math.sin(tilt) * 0.75,
        y + s * 0.9 + l * Math.cos(tilt) * 0.92,
        z - Math.sin(a) * l * Math.sin(tilt) * 0.75,
        s * 0.235,
        l,
        s * 0.055,
        pick(greens),
        -tilt,
        a
      )
    }
  }
  function spray(x, y, z, s, c, count = 12) {
    for (let j = 0; j < count; j++) {
      const a = j * 2.4,
        r = rand() * 0.54 * s,
        dx = x + Math.cos(a) * r,
        dz = z + Math.sin(a) * r,
        h = s * (0.42 + rand() * 0.78)
      rod(dx, y + h / 2, dz, 0.014 * s, h, 0x407340)
      leaf(dx, y + h * 0.58, dz, s * 0.083, s * 0.26, s * 0.052, pick(greens), 0.78, a)
      const cc = Array.isArray(c) ? pick(c) : c
      for (let k = 0; k < 5; k++)
        leaf(
          dx + Math.sin(k * 1.257) * s * 0.094,
          y + h,
          dz + Math.cos(k * 1.257) * s * 0.094,
          s * 0.078,
          s * 0.065,
          s * 0.093,
          cc,
          0.3,
          k * 1.257
        )
      shape('bud', dx, y + h + 0.043 * s, dz, 0.064 * s, 0.047 * s, 0.064 * s, 0xffbf4b)
    }
  }
  function tree(x, z, s) {
    rod(x, s * 1.39, z, s * 0.19, s * 2.8, wood)
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4,
        r = rand() * s * 1.65
      shape(
        'tree',
        x + Math.cos(a) * r,
        (2.95 + rand() * 1.9) * s,
        z + Math.sin(a) * r,
        1.56 * s,
        1.38 * s,
        1.5 * s,
        pick(greens)
      )
    }
  }
  for (let i = 0; i < 16; i++) {
    const x = i * 2.25 - 17
    if (i % 4 !== 0) tree(x, 16 + rand(), 0.78 + rand() * 0.65)
    if (i === 0 || i === 3 || i === 12 || i === 15) tree(x, -12 - rand() * 3, 1.14)
    if (i % 2 === 0) tree(i % 4 === 0 ? 18 : -18, rand() * 25 - 12, 1.38)
  }
  for (let i = 0; i < 50; i++) {
    const x = i * 0.74 - 18
    bush(x, 0.35, -8 - rand() * 2, 0.6 + rand() * 0.4, true)
    bush(x, 0.42, 14.7, 0.79, true)
    if (i % 2 === 0) spray(x, 0, -6 - rand() * 0.6, 0.88, blooms, 9)
  }
  // Stone walks, flanking beds and an open courtyard.
  box(0, 0.001, 9.5, 30, 0.04, 9.1, 0xe5c58e)
  for (const x of [-10, 0, 10]) {
    for (let i = 0; i < 9; i++) box(x, 0.03, 5.5 + i, 2.35, 0.045, 0.965, i % 2 ? 0xf1d8ab : 0xf6ddb2)
    for (const side of [-1, 1]) {
      const dx = x + side * 3.44
      box(dx, 0.16, 11.68, 2.53, 0.32, 3.42, 0xc99c73)
      block(dx, 11.68, 2.53, 3.42)
      box(dx, 0.33, 11.68, 2.61, 0.14, 3.5, cream)
      for (let j = 0; j < 6; j++) {
        const qx = dx + ((j % 2) - 0.5) * 1.02,
          qz = 10.52 + Math.floor(j / 2) * 1.1
        bush(qx, 0.55, qz, 0.65, true)
        spray(qx, 0.74, qz, 0.72, blooms, 6)
      }
      rod(dx, 1.85, 12, 0.13, 3, wood)
      leaf(dx, 3, 12, 0.7, 2.2, 0.7, 0x386c42)
    }
  }
  // Walls and pitched iron roof. Garden chapters use an open timber pergola.
  function post(x, z) {
    box(x, 2.15, z, 0.19, 4.3, 0.19, trim)
    for (const y of [0.17, 0.38, 1, 3.64, 3.83, 4.12])
      box(x, y, z, 0.31, y === 0.17 ? 0.34 : 0.1, 0.31, y === 3.83 ? gold : cream)
  }
  function archedWindows(x, court) {
    block(x, -5, 10, 0.23)
    const ivory = 0xfff0ce,
      white = 0xfff7de
    box(x, 0.36, -5, 10, 0.72, 0.26, paint)
    box(x, 0.73, -5, 10, 0.12, 0.51, ivory)
    const count = court ? 3 : 5,
      w = 10 / count
    for (let n = 0; n < count; n++) {
      const cx = x - 5 + w * (n + 0.5),
        rad = w * 0.46,
        spring = 4.045 - rad
      for (const side of [-1, 1]) {
        const px = cx + side * rad
        box(px, 2.43, -5, 0.136, 3.44, 0.21, white)
        box(px, spring, -5, 0.224, 0.145, 0.28, ivory)
        for (const k of [0.29, 0.63])
          box(cx + side * rad * k, (spring + 0.76) / 2, -5, 0.037, spring - 0.76, 0.06, ivory)
      }
      box(cx, spring, -5, w, 0.086, 0.17, ivory)
      box(cx, 1.72, -5, w, 0.048, 0.082, white)
      for (let j = 0; j < 28; j++) {
        const a = ((j + 0.5) * Math.PI) / 28
        for (const scale of [1, 0.51])
          box(
            cx + Math.cos(a) * rad * scale,
            spring + Math.sin(a) * rad * scale,
            -5,
            0.088 * scale,
            rad * scale * 0.12,
            0.177 * scale,
            ivory,
            a
          )
      }
      for (let j = 1; j < 6; j++) {
        const a = (j * Math.PI) / 6
        box(
          cx + Math.cos(a) * rad * 0.75,
          spring + Math.sin(a) * rad * 0.75,
          -5,
          0.5 * rad,
          0.043,
          0.08,
          white,
          a
        )
      }
    }
  }
  function wall(x, z, w, side = false) {
    const beam = (dx, y, a, b, c, col) =>
      box(x + (side ? 0 : dx), y, z + (side ? dx : 0), side ? c : a, b, side ? a : c, col)
    beam(0, 0.46, w, 0.92, 0.16, paint)
    beam(0, 0.97, w + 0.02, 0.11, 0.27, cream)
    beam(0, 0.115, w, 0.18, 0.22, trim)
    if (house) beam(0, 3.78, w, 1.05, 0.23, paint)
    if (garden) {
      block(x, z, side ? 0.16 : w, side ? w : 0.16)
      return
    }
    for (let j = 0; j <= 4; j++) {
      const off = w * (j / 4 - 0.5)
      if (ch !== 2 || j % 2 === 0) beam(off, 2.53, 0.054, 3.08, 0.082, trim)
      beam(off, 0.51, 0.045, 0.77, 0.2, trim)
    }
    for (const y of ch === 2 ? [3.12, 4.02] : [2.57, 3.14, 3.42, 4.02]) beam(0, y, w, 0.066, 0.09, trim)
    if (!garden) {
      const glass = new T.Mesh(
        new T.BoxGeometry(side ? 0.022 : w, 2.98, side ? w : 0.022),
        new T.MeshBasicMaterial({
          color: 0x8cd4e7,
          opacity: 0.105,
          transparent: true,
          depthWrite: false,
        })
      )
      glass.position.set(x, 2.5, z)
      scene.add(glass)
    }
    block(x, z, side ? 0.16 : w, side ? w : 0.16)
  }
  for (const x of [-15, -5, 5, 15]) {
    for (const z of [-5, -1.32, 1.32, 5]) post(x, z)
    for (const z of [-3.18, 3.18]) {
      if (Math.abs(x) === 15) wall(x, z, 3.64, true)
      else if (garden) {
        box(x, 0.62, z, 0.55, 1.24, 3.57, trim)
        block(x, z, 0.55, 3.57)
        for (let j = 0; j < 5; j++) bush(x, 1.24, z + (j - 2) * 0.69, 0.54, true)
      } else {
        box(x, 1.98, z, 0.21, 3.96, 3.62, paint)
        box(x, 1, z, 0.31, 0.13, 3.62, cream)
        box(x, 0.45, z, 0.26, 0.9, 3.62, trim)
        block(x, z, 0.23, 3.64)
        for (const sign of [-1, 1]) {
          box(x + 0.13 * sign, 2.34, z, 0.08, 1.83, 1.23, gold)
          box(x + 0.18 * sign, 2.34, z, 0.04, 1.74, 1.14, cream)
          print(x, z, sign, ch * 3 + (z > 0 ? 2 : sign > 0 ? 0 : 1))
        }
      }
    }
    if (Math.abs(x) === 15) wall(x, 0, 2.64, true)
    box(x, 3.78, 0, 0.23, 0.68, 2.7, trim)
    for (const s of [-1, 1]) box(x, 3.13, s * 1.04, 0.23, 0.18, 1.12, trim, 0, 0, s * -0.79)
  }
  for (let i = 0; i <= 24; i++) {
    const x = i * 1.25 - 15
    for (const sign of [-1, 1]) {
      box(x, 5.18, sign * 2.5, 0.095, 0.13, 5.56, trim, 0, 0, sign * 0.396)
      if (i % 4 === 0) {
        box(x, 4.14, sign * 3.87, 0.15, 0.15, 2.92, trim, 0, 0, sign * 0.73)
        if (i % 8 === 0) post(x, sign * 5)
      }
    }
    if (i % 4 === 0) box(x, 4.27, 0, 0.16, 0.16, 10, trim)
  }
  for (const z of [-5, -2.5, 0, 2.5, 5]) box(0, 6.24 - Math.abs(z) * 0.42, z, 30.5, 0.18, 0.18, trim)
  if (house || ch === 2)
    for (const s of [-1, 1])
      box(0, 5.33, s * 2.6, 30.5, 0.16, 5.85, ch === 2 ? wood : 0xe5c49a, 0, 0, s * 0.396)
  function table(x, z, w, d, h = 0.86) {
    block(x, z, w, d)
    shade(x, 0.056, z, w * 1.63, d * 2.6)
    box(x, h - 0.04, z, w, 0.095, d, wood)
    box(x, h - 0.102, z, w - 0.04, 0.035, d - 0.04, gold)
    box(x, h - 0.21, z, w - 0.09, 0.19, d - 0.09, dark)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const xx = x + a * (w * 0.5 - 0.11),
          zz = z + b * (d * 0.5 - 0.11)
        shade(xx, 0.055, zz, 0.43, 0.37)
        rod(xx, h * 0.38, zz, 0.053, h * 0.76, wood)
        rod(xx, 0.12, zz, 0.071, 0.2, dark)
        ball(xx, h * 0.52, zz, 0.083, 0.109, 0.083, wood)
      }
  }
  function books(x, y, z, n) {
    for (let i = 0; i < n; i++) {
      const a = rand() * 0.45 - 0.2
      box(x, y + 0.05, z, 0.47, 0.086, 0.32, pick([trim, dark, 0xb44236, 0x365c69]), 0, a)
      box(x, y + 0.05, z, 0.463, 0.053, 0.326, cream, 0, a)
      y += 0.09
    }
  }
  function paper(x, z, id, r) {
    table(x, z, 1.62, 0.82)
    const clue = plants[Math.floor(id / 3)].clues[id % 3]
    books(x - 0.5, 0.87, z + 0.04, 2 + (id % 3))
    if (id % 3 === 0) {
      box(x + 0.13, 0.91, z, 0.67, 0.07, 0.45, dark, 0, -0.21)
      for (const s of [-1, 1])
        box(x + 0.13 + s * 0.15, 0.96, z + s * 0.032, 0.303, 0.07, 0.405, cream, s * -0.09, -0.21)
    } else {
      box(x + 0.1, 0.93, z, 0.56, 0.1, 0.39, cream, 0, 0.14)
      rod(x + 0.1, 0.994, z, 0.063, 0.032, 0xba362f)
    }
    rod(x + 0.586, 0.949, z - 0.16, 0.076, 0.16, trim)
    rod(x + 0.586, 1.038, z - 0.16, 0.057, 0.034, gold)
    leaf(x + 0.634, 1.203, z - 0.16, 0.046, 0.226, 0.022, cream, -0.34)
    mark('clue', id, clue.title, x + 0.1, 1.14, z, r)
  }
  function station(p, x, z, r) {
    table(x, z, 3, 1.19, 0.92)
    const machine = instrument(p.id)
    machine.position.set(x + 0.55, 0.934, z)
    scene.add(machine)
    shade(x - 0.78, 0.93, z, 0.93, 0.7)
    shade(x + 0.55, 0.93, z, 1.77, 1.04)
    pot(x - 0.78, 0.93, z, 0.49)
    label(p.name, x, 0.715, z + 0.554, 1.14, 0.255)
    mark('tool', p.id, p.tool, x + 0.18, 1.64, z + 0.33, r)
    growth.push({ id: p.id, x: x - 0.78, z, y: 1.41 })
  }
  function packet(p, x, z, r) {
    table(x, z, 1.38, 0.87)
    const c = p.colour
    box(x, 1.17, z, 0.53, 0.61, 0.092, 0xffe3a3)
    box(x, 1.44, z, 0.55, 0.087, 0.11, gold)
    box(x, 1.05, z, 0.028, 0.21, 0.11, trim)
    for (let i = 0; i < 7; i++)
      ball(
        x + Math.cos(i * 0.898) * 0.092,
        1.218 + Math.sin(i * 0.898) * 0.092,
        z + 0.058,
        0.061,
        0.065,
        0.021,
        c
      )
    ball(x, 1.218, z + 0.083, 0.061, 0.061, 0.024, gold)
    pot(x - 0.456, 0.86, z, 0.225)
    pot(x + 0.475, 0.86, z, 0.238)
    mark('seed', p.id, p.name + ' seeds', x, 1.636, z, r)
  }
  function porch(x, s) {
    palm(x + s * 1.84, 0.03, 5.72, 0.65)
    block(x + s * 1.84, 5.72, 0.8, 0.8)
    // Uprights with flowering runners.
    for (let j = 0; j < 22; j++) {
      const a = j * 0.81
      leaf(
        x + s * (1.31 + 0.19 * Math.cos(a)),
        0.4 + j * 0.156,
        5 + 0.17 * Math.sin(a),
        0.105,
        0.18,
        0.074,
        pick(greens),
        a
      )
      if (j % 3 === 0)
        shape(
          'bud',
          x + s * (1.31 + 0.2 * Math.cos(a)),
          0.4 + j * 0.156,
          5 + 0.2 * Math.sin(a),
          0.117,
          0.11,
          0.11,
          pick(blooms)
        )
    }
  }
  const specimens = plants.slice(ch * 3, ch * 3 + 3)
  for (let r = 0; r < 3; r++) {
    const x = roomX(r)
    const centerLibrary = house && r === 1
    const court = ch === 0 && r === 1
    if (r !== 1) {
      const group = furnishings(ch, r)
      group.position.x = x
      scene.add(group)
      const side = r === 0 ? -1 : 1
      block(x + side * 4.53, -2.93, 0.85, 2.6)
      block(x + side * 3.62, -3.85, 0.65, 0.7)
      shade(x + side * 4.53, 0.051, -2.94, 2.5, 3.8)
      shade(x + side * 3.62, 0.052, -3.85, 1.3, 1.1)
    }
    if (centerLibrary) {
      block(0, -4.62, 10, 0.91)
      for (const side of [-1, 1]) for (const z of [-3.16, 3.16]) block(side * 4.675, z, 0.65, 3.66)
    }
    if (ch === 2 || centerLibrary) {
      for (let j = 0; j < 29; j++)
        box(x, 0.005, -5 + ((j + 0.5) * 10) / 29, 10, 0.055, 0.34, j % 2 ? tile : lightTile)
    } else
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 10; j++) {
          const dx = x - 4.5 + i,
            dz = -4.5 + j
          box(dx, 0.005, dz, 0.996, 0.055, 0.996, (i + j) % 2 ? lightTile : tile)
          if (i && j && !house) box(dx - 0.5, 0.037, dz - 0.5, 0.162, 0.012, 0.162, trim, 0, Math.PI / 4)
        }
    if (ch === 0) archedWindows(x, r === 1)
    else if (!centerLibrary) for (const dx of [-3.75, -1.25, 1.25, 3.75]) wall(x + dx, -5, 2.5)
    for (const dx of [-3.15, 3.15]) wall(x + dx, 5, 3.7)
    for (const dx of [-1.3, 1.3]) post(x + dx, 5)
    box(x, 3.83, 5, 2.6, 0.56, 0.22, trim)
    label(chapters[ch].rooms[r], x, 3.82, 5.13, 2.08, 0.445)
    for (const s of [-1, 1]) {
      box(x, 4.07, s * 5, 10, 0.15, 0.24, cream)
      if (court) {
        block(s * 3.5, -3.68, 2.35, 1.33)
        shade(s * 3.5, 0.052, -3.68, 3.15, 2.3)
        porch(x, s)
        continue
      }
      if (!centerLibrary && (r === 1 || s !== r - 1)) {
        palm(x + s * (r === 1 ? 4.17 : 3.82), 0, -4.02, 0.67)
        block(x + s * (r === 1 ? 4.17 : 3.82), -4.02, 0.88, 0.88)
        // Long flower troughs under the rear windows.
        box(x + s * 2.65, 0.59, -4.59, 2.01, 0.67, 0.65, trim)
        box(x + s * 2.65, 0.92, -4.59, 2.09, 0.08, 0.72, cream)
        for (let i = 0; i < 3; i++)
          spray(x + s * (1.98 + i * 0.65), 0.93, -4.58, 0.68, blooms[(ch + r + i) % 5], 7)
        block(x + s * 2.65, -4.59, 2.1, 0.72)
      }
      if (house) {
        if (!centerLibrary) {
          const velvet = ch === 1 ? 0x953544 : 0x323e7e
          const cx = x + s * 3.82
          rod(x, 3.45, -4.42, 0.053, 9.4, gold, Math.PI / 2)
          for (let j = -4; j <= 4; j++) {
            const a = j * 0.106
            shape('pot', cx + a, 2.75, -4.4 + 0.056 * (j % 2), 0.141, 1.43, 0.12, velvet, -a * 0.36)
            shape('pot', cx + a, 1.12, -4.4 + 0.056 * (j % 2), 0.14, 1.97, 0.12, velvet, a * 0.29)
          }
          box(cx, 2.036, -4.28, 0.96, 0.109, 0.24, gold)
        }
        if (s === 1)
          for (let j = 0; j < 8; j++) {
            const a = (j * tau) / 8
            rod(x + Math.sin(a) * 0.7, 3.09, Math.cos(a) * 0.7, 0.039, 0.56, gold)
            ball(x + Math.sin(a) * 0.7, 3.4, Math.cos(a) * 0.7, 0.095, 0.17, 0.095, 0xffedb9)
            box(x + 0.35 * Math.sin(a), 2.85, 0.35 * Math.cos(a), 0.04, 0.06, 0.73, gold, 0, a)
          }
        porch(x, s)
        continue
      }
      if (ch === 2) {
        for (let j = 0; j < 9; j++) {
          const dx = s * (j + 0.5) * 0.55,
            y = 3.35 + 0.021 * j * j
          box(x + dx, y, -3.2, 0.56, 0.025, 0.035, wood, s * 0.073 * j)
          shape(
            'cone',
            x + dx,
            y - 0.214,
            -3.2,
            0.21,
            0.43,
            0.026,
            [0xc64033, cream, trim, 0xfbbf52][j % 4],
            Math.PI
          )
        }
        for (let j = 0; j < 12; j++) {
          const a = (j * tau) / 12
          box(
            x + s * 3.52 + 0.42 * Math.cos(a),
            2.02 + 0.42 * Math.sin(a),
            -4.31,
            0.153,
            0.253,
            0.14,
            j % 3 === 0 ? cream : 0xe97342,
            a
          )
        }
        porch(x, s)
        continue
      }
      // Hanging planters and pendants.
      const px = x + s * 2.96
      rod(px, 3.89, -2.25, 0.019, 1.36, gold)
      pot(px, 2.93, -2.25, 0.48, trim)
      bush(px, 3.4, -2.25, 0.47, true)
      for (let j = 0; j < 6; j++) {
        const dx = px + Math.cos(j) * 0.35,
          dz = -2.25 + Math.sin(j) * 0.35
        for (let k = 0; k < 4 + (j % 3); k++)
          leaf(
            dx + 0.05 * Math.sin(k * 3),
            3.27 - 0.147 * k,
            dz,
            0.08,
            0.126,
            0.062,
            pick(greens),
            k % 2 ? 0.5 : -0.5
          )
      }
      porch(x, s)
    }
    if (!garden && ch !== 2 && !court && !centerLibrary) {
      const rug = [0x40756c, 0xa4463b, 0x34677b, 0x805346, 0x2f526f, trim][ch]
      box(x, 0.05, 0, 4, 0.02, 5, rug)
      for (let i = 0; i < 3; i++) {
        const a = 0.11 + i * 0.096
        for (const s of [-1, 1]) {
          box(x + s * (2 - a), 0.064, 0, 0.022, 0.008, 5 - a * 2, 0xe5bf83)
          box(x, 0.064, s * (2.5 - a), 4 - a * 2, 0.008, 0.022, 0xe5bf83)
        }
      }
      for (const s of [-1, 1])
        for (let j = 0; j < 22; j++) box(x - 1.89 + 0.18 * j, 0.046, s * 2.54, 0.095, 0.015, 0.11, cream)
      for (let i = 0; i < 12; i++)
        leaf(
          x + 0.53 * Math.cos((i * tau) / 12),
          0.068,
          0.53 * Math.sin((i * tau) / 12),
          0.34,
          0.006,
          0.079,
          0xd4b977,
          0,
          (-i * tau) / 12
        )
      rod(x, 0.068, 0, 0.142, 0.01, 0xe7cb89)
    }
    if (!court) {
      rod(x, 4.76, 0, 0.028, 2.98, gold)
      rod(x, 3.51, 0, 0.224, 0.105, gold)
      ball(x, 3.23, 0, 0.34, 0.36, 0.34, 0xffe6a1)
      rod(x, 2.92, 0, 0.155, 0.081, gold)
    }
    if (centerLibrary) {
      // Inlaid medallion below the chandelier.
      rod(x, 0.044, 0.47, 1.72, 0.016, ch === 1 ? 0x98473a : 0x315369)
      rod(x, 0.055, 0.47, 1.59, 0.012, 0xd7aa6f)
      rod(x, 0.064, 0.47, 1.53, 0.01, ch === 1 ? 0x9d4838 : 0x375976)
      for (let k = 0; k < 32; k++) {
        const a = (k * tau) / 32
        box(
          x + Math.cos(a) * 1.38,
          0.072,
          0.47 + Math.sin(a) * 1.38,
          0.09,
          0.004,
          0.09,
          0xffc793,
          0,
          -a + Math.PI / 4
        )
        if (k % 2 === 0)
          leaf(
            x + Math.cos(a) * 0.72,
            0.072,
            0.47 + Math.sin(a) * 0.72,
            0.43,
            0.005,
            0.083,
            0xe8b676,
            0,
            -a
          )
      }
      rod(x, 0.073, 0.47, 0.24, 0.012, 0xd7aa6f)
    }
    if (house || night) {
      const lamp = new T.PointLight(0xffce82, 11, 9)
      lamp.position.set(x, 2.91, 0)
      scene.add(lamp)
    }
    const p = specimens.find((v) => v.room === r)
    station(p, x, [-3.46, -2.78, -2.54, -3.69, -2.7, -2.93][ch], r)
    if (garden) {
      for (let j = 0; j < 26; j++) {
        const x1 = x + (j - 12.5) * 0.382
        bush(x1, 4.02, -3.35, 0.45, true)
        if (j % 3 === 0)
          for (let k = 0; k < 6; k++)
            shape(
              'bud',
              x1,
              3.73 - k * 0.119,
              -3.37,
              0.155 - 0.017 * k,
              0.14,
              0.147 - 0.017 * k,
              night ? 0x987ad6 : 0xdb8fac
            )
      }
    }
    const sign = (r + ch) % 2 ? 1 : -1
    const sites = [
      [x + sign * 3.24, -2.49],
      [x - sign * 3.1, -2.31],
      [x + sign * 3.36, 3.22],
      [x - sign * 3.1, 6.92],
    ]
    // A few clues sit on writing tables in the room itself, away from the walls.
    if ((r + ch) % 3 === 0 && ch > 0) sites[1] = [x - sign * 2.53, -1.11]
    if (ch === 2 || ch === 5) sites[0] = [x + sign * 3.16, -3.45]
    if (ch === 3 && r === 1) sites[2] = [x + sign * 2.58, 2.08]
    const seedSlot = ch === 0 ? 1 : (ch + r) % 3
    packet(
      specimens.find((v) => v.seedRoom === r),
      ...sites.splice(seedSlot, 1)[0],
      r
    )
    specimens.forEach((v, i) =>
      paper(...sites[(i + r + ch) % 3], v.clues.find((q) => q.room === r).id, r)
    )
    const bx = x - sign * (centerLibrary ? 2.97 : 3.25)
    if (house || ch === 2) {
      box(bx, 1.4, 4.39, 2.48, 2.8, 0.33, dark)
      for (let j = 0; j < 5; j++) {
        box(bx, 0.44 + j * 0.51, 4.25, 2.53, 0.094, 0.56, wood)
        for (let k = 0; k < 14; k++)
          box(
            bx - 1.09 + k * 0.166,
            0.66 + j * 0.51,
            4.15,
            0.143,
            0.31 + rand() * 0.14,
            0.3,
            pick([trim, paint, dark, 0x7e3526, 0xc19048])
          )
      }
      block(bx, 4.25, 2.56, 0.62)
    } else {
      for (let i = 0; i < 3; i++) palm(bx - 0.78 + i * 0.8, 0.04, 4.13, i === 1 ? 0.83 : 0.56)
      block(bx, 4.1, 2.36, 0.84)
    }
    if (r === 1) {
      const cx = x + sign * 3.19
      box(cx, 0.53, 7, 1.75, 0.99, 0.88, dark)
      box(cx, 1.07, 7, 1.8, 0.19, 0.93, wood)
      for (const k of [-0.68, 0, 0.68]) box(cx + k, 0.6, 7, 0.109, 1.15, 0.96, gold)
      label('Sea chest', cx, 0.68, 6.48, 1.13, 0.3, Math.PI)
      block(cx, 7, 1.84, 1)
      mark('gate', ch, 'Sea chest', cx, 1.43, 7, r)
    }
  }
  const contactMesh = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }),
    contacts.length
  )
  contacts.forEach((m, i) => contactMesh.setMatrixAt(i, m))
  scene.add(contactMesh)
  finish()
  function grow(id, animate) {
    const obj = growth.find((g) => g.id === id),
      p = plants[id]
    if (!obj || obj.stem) return
    const group = new T.Group()
    obj.stem = group
    const part = (geo, c, x, y, z, w, h, d, tilt = 0, a = 0) => {
      const mesh = new T.Mesh(geos[geo], new T.MeshLambertMaterial({ color: c }))
      mesh.position.set(x, y, z)
      mesh.rotation.set(0, a, tilt, 'YXZ')
      mesh.scale.set(w, h, d)
      group.add(mesh)
    }
    const h = 0.37 + p.height * 0.009
    part('pole', 0x547334, 0, h * 0.5, 0, 0.019, h, 0.019)
    for (let i = 0; i < p.leaves; i++) {
      const a = i * 2.4
      part(
        'leaf',
        pick(greens),
        0.134 * Math.cos(a),
        h * (0.17 + (i * 0.6) / p.leaves),
        -0.134 * Math.sin(a),
        0.079,
        0.19,
        0.032,
        -0.98,
        a
      )
    }
    const spikes = [1, 3, 9, 15].includes(id)
    for (let k = 0; k < (spikes ? 6 : 1); k++) {
      const x = spikes ? 0.096 * Math.sin(k * 2.4) : 0,
        y = h - 0.092 * k,
        z = spikes ? 0.096 * Math.cos(k * 2.4) : 0
      const size = spikes ? 0.54 : 1
      for (let j = 0; j < 6 + (id % 6); j++) {
        const a = (j * tau) / (6 + (id % 6))
        part(
          'ball',
          p.colour,
          x + Math.sin(a) * 0.131 * size,
          y + Math.cos(a) * 0.126 * size,
          z,
          0.081 * size,
          0.17 * size,
          0.061 * size,
          -a
        )
      }
      part('ball', gold, x, y, z + 0.053 * size, 0.076 * size, 0.076 * size, 0.044 * size)
    }
    group.position.set(obj.x, obj.y, obj.z)
    scene.add(group)
    if (animate) {
      group.scale.setScalar(0.001)
      alive.push({ group, t: 0 })
    }
  }
  for (const g of growth) if (save.grown.includes(g.id)) grow(g.id, false)
  const dust = new T.BufferGeometry(),
    coords = []
  for (let i = 0; i < 620; i++) coords.push(rand() * 30 - 15, rand() * 5, rand() * 18 - 5)
  dust.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const pollen = new T.Points(
    dust,
    new T.PointsMaterial({ color: 0xfff3b8, size: 0.022, transparent: true, opacity: 0.68 })
  )
  scene.add(pollen)
  function update(t, dt, motion) {
    if (motion && sails) sails.rotation.z -= dt * 0.18
    pollen.visible = motion
    if (motion) {
      pollen.position.x = Math.sin(t * 0.36) * 0.37
      pollen.position.y = Math.sin(t * 0.6) * 0.23
    }
    for (const o of alive) {
      o.t = Math.min(1, o.t + (motion ? dt / 1.75 : 1))
      o.group.scale.setScalar(1 - (1 - o.t) ** 3)
    }
  }
  function restoreGlass() {
    const { width, height, cells } = glazing(ch, save.windows[ch])
    const group = new T.Group(),
      step = 1.16 / Math.max(width, height)
    const lead = new T.MeshBasicMaterial({ color: 0x503e30 })
    const backing = new T.Mesh(
      new T.BoxGeometry(width * step + 0.067, height * step + 0.067, 0.034),
      lead
    )
    group.add(backing)
    const pieces = new T.InstancedMesh(
      new T.BoxGeometry(step * 0.94, step * 0.94, 0.054),
      new T.MeshBasicMaterial(),
      cells.length
    )
    cells.forEach((c, i) => {
      const px = ((i % width) - (width - 1) / 2) * step,
        py = ((height - 1) / 2 - Math.floor(i / width)) * step
      pieces.setMatrixAt(i, new T.Matrix4().makeTranslation(px, py, 0))
      pieces.setColorAt(i, new T.Color(c || 0x374b42).multiplyScalar(c ? 1.6 : 1))
    })
    group.add(pieces)
    group.position.set(0, 3.11, 4.63)
    const chain = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 1.15, 8), lead)
    chain.position.y = 1.03
    group.add(chain)
    scene.add(group)
  }
  if (save.restored.includes(ch)) restoreGlass()
  return { scene, obstacles, items, grow, update, restoreGlass }
}
