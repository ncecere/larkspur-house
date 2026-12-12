import * as T from 'three'

const tau = Math.PI * 2
const vector = (x, y, z) => new T.Vector3(x, y, z)
const up = vector(0, 1, 0)
const foliage = [0x32674c, 0x537c44, 0x658e4d, 0x7c9e53, 0x40754d]
const lilac = [0x9570df, 0xc49fff, 0x7151b7, 0x9577dd, 0xb497ee]
const periwinkle = [0x7273e6, 0x9d9dff, 0x5253ab, 0x918bec, 0x7b75ce]

// Two old standards trained across the ironwork. Shapes in the crown are instanced.
// The bark, pots and branches share one indexed mesh, including their painted bands.
export function wisteria() {
  const group = new T.Group()
  group.name = 'Wisteria walk'
  let seed = 9724
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const vary = (n) => (random() - 0.5) * 2 * n
  const pick = (palette) => palette[Math.floor(random() * palette.length)]

  // The cross-section of each petal and leaf folds up slightly along its midrib.
  const blade = new T.BufferGeometry()
  blade.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, 0, 0, -0.9, 0.28, 0, -1, 0.58, -0.15, 0, 1, -0.52, 1, 0.58, -0.15, 0.9, 0.28, 0, 0, 0.47,
        0.31,
      ],
      3
    )
  )
  blade.setIndex([6, 1, 0, 6, 2, 1, 6, 3, 2, 6, 4, 3, 6, 5, 4, 6, 0, 5])
  blade.computeVertexNormals()
  const forms = {
    leaf: blade,
    bud: new T.OctahedronGeometry(1),
    flower: new T.IcosahedronGeometry(1),
  }
  // Smooth normals on the small polygonal buds keep the clusters soft from below.
  for (const blossom of [forms.bud, forms.flower]) {
    blossom.setAttribute('normal', blossom.attributes.position)
  }
  const batches = { leaf: [], bud: [], flower: [] },
    temp = new T.Object3D()
  function add(form, point, w, h, d, tint, angle = 0, tilt = 0) {
    temp.position.copy(point)
    temp.scale.set(w, h, d)
    temp.rotation.set(tilt, angle, 0, 'YXZ')
    temp.updateMatrix()
    batches[form].push([temp.matrix.clone(), tint])
  }
  function leaves(origin, count, size, colour = foliage) {
    const a = random() * tau
    for (let i = 0; i < count; i++) {
      const l = size * (1 + vary(0.33))
      add('leaf', origin, l * 0.23, l, l * 0.23, pick(colour), a + 2.4 * i, 0.57 + random() * 1.57)
    }
  }

  const xyz = [],
    rgb = [],
    faces = []
  const paint = new T.Color()
  function vertex(p, c, tone) {
    xyz.push(p.x, p.y, p.z)
    paint.set(c).multiplyScalar(tone).toArray(rgb, rgb.length)
  }
  function stitch(n) {
    const start = xyz.length / 3 - 2 * n
    for (let i = 0; i < n; i++) {
      const a = start + i,
        b = start + ((i + 1) % n)
      faces.push(a, b, a + n, b, b + n, a + n)
    }
  }

  function bough(points, r1, r2, bark = 0x84604b, n = 7) {
    const curve = new T.CatmullRomCurve3(points)
    const steps = (points.length - 1) * 3
    let radial = vector(1, 0, 0)
    for (let k = 0; k <= steps; k++) {
      const t = k / steps,
        p = curve.getPoint(t),
        dir = curve.getTangent(t)
      if (Math.abs(dir.dot(radial)) > 0.999) radial = vector(0, 0, 1)
      radial.addScaledVector(dir, -dir.dot(radial)).normalize()
      const cross = dir.clone().cross(radial)
      for (let j = 0; j < n; j++) {
        const a = (j * tau) / n,
          r = (r1 + (r2 - r1) * t) * (1 + 0.046 * Math.sin(3 * a + 9 * t))
        const v = p
          .clone()
          .addScaledVector(radial, r * Math.cos(a))
          .addScaledVector(cross, r * Math.sin(a))
        vertex(v, bark, 0.91 + 0.1 * Math.cos(a * 4 - 6 * t))
      }
      if (k) stitch(n)
    }
    return curve
  }

  function vessel(x, z, h, r, colour, lip, planted = true) {
    const accent = 0xffd59a
    const profile = [
      [0.7, 0, colour],
      [0.76, 0.035, colour],
      [0.76, 0.08, lip],
      [0.7, 0.1, colour],
      [0.74, 0.22, colour],
      [0.94, 0.52, colour],
      [1, 0.68, colour],
      [0.99, 0.76, colour],
      [0.976, 0.785, accent],
      [0.967, 0.809, accent],
      [0.95, 0.82, colour],
      [0.9, 0.91, colour],
      [0.96, 0.93, lip],
      [0.97, 0.98, lip],
      [0.94, 1, lip],
      [0.84, 1, lip],
      [0.81, 0.96, colour],
      [0.82, planted ? 0.92 : 0.42, planted ? 0x51392a : 0x5f382c],
      [0.002, planted ? 0.92 : 0.42, 0x433126],
    ]
    profile.forEach(([radius, y, c], k) => {
      for (let i = 0; i < 28; i++) {
        const a = (tau * i) / 28
        vertex(
          vector(x + Math.sin(a) * r * radius, 0.039 + y * h, z + Math.cos(a) * r * radius),
          c,
          0.84 + 0.15 * y + 0.025 * Math.sin(8 * a)
        )
      }
      if (k) stitch(28)
    })
    return vector(x, 0.039 + h * 0.92, z)
  }

  function bouquet(x, z, rose) {
    const base = vessel(
      x,
      z,
      rose ? 0.37 : 0.48,
      rose ? 0.24 : 0.32,
      rose ? 0xb9633f : 0xea9060,
      0xd68655
    )
    const palette = rose
      ? [0x9d2947, 0xd13959, 0xef5777, 0xf89296]
      : [0xe998ae, 0xffc6cc, 0xffd2d2, 0xffe5dc]
    const greens = [0x21593f, 0x36734c, 0x45804a, 0x6e9544]
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4,
        r = Math.sqrt(j / 11) * (rose ? 0.22 : 0.32)
      const pt = base
        .clone()
        .add(vector(r * Math.sin(a), (rose ? 0.53 : 0.58) - r * 0.48 + vary(0.065), r * Math.cos(a)))
      const joint = base.clone().lerp(pt, 0.49)
      bough([base, pt], 0.011, 0.005, 0x507244, 4)
      leaves(joint, 7, 0.23, greens)
      leaves(pt.clone().addScaledVector(up, -0.09), 6, 0.17, greens)
      if (rose) {
        const colour = pick(palette)
        add('flower', pt, 0.054, 0.059, 0.055, colour)
        for (let i = 0; i < 11; i++) {
          const t = i * 2.4,
            s = 0.053 - i * 0.002
          add(
            'leaf',
            pt.clone().add(vector(s * Math.sin(t), -0.04, s * Math.cos(t))),
            0.042,
            0.083,
            0.038,
            i > 5 ? colour : palette[2],
            t,
            0.52 - 0.12 * i
          )
        }
      } else {
        const tint = pick(palette)
        add('flower', pt, 0.115, 0.09, 0.115, tint)
        for (let k = 0; k < 21; k++) {
          const y = k / 20,
            u = Math.sqrt(1 - y * y) * 0.111
          const p = pt.clone().add(vector(u * Math.cos(2.4 * k), 0.099 * y, u * Math.sin(2.4 * k)))
          add('flower', p, 0.038, 0.033, 0.038, k % 3 ? tint : pick(palette), k)
        }
      }
    }
  }

  // The open florets are thickest at the shoulder. Tiny closed buds gather at
  // the bottom in a loose spiral around the pendant's tapering central stalk.
  function pendant(start, h, palette) {
    const a = random() * tau,
      sway = vector(vary(0.105), 0, vary(0.105))
    const count = Math.round(h * 23) + 9
    const radius = (0.074 + h * 0.078) * (1 + vary(0.13))
    const at = (t) =>
      start
        .clone()
        .addScaledVector(sway, t * (2 - t))
        .addScaledVector(up, -t * h)
    const scallop = palette[2]
    const steps = 6
    for (let k = 0; k <= steps; k++) {
      const t = k / steps,
        p = at(t),
        r = radius * (0.57 + 0.43 * Math.sin(Math.PI * t)) * (1 - t * 0.985)
      for (let i = 0; i < 5; i++) {
        const angle = (i * tau) / 5 + a
        vertex(
          p.clone().add(vector(Math.cos(angle) * r, 0, Math.sin(angle) * r)),
          scallop,
          0.87 + 0.1 * k
        )
      }
      if (k) stitch(5)
    }
    for (let i = 0; i < count; i++) {
      const t = i / count,
        angle = a + i * 2.4 + vary(0.12)
      const size = radius * (1 - 0.8 * t * t),
        offset = size * (0.62 + vary(0.18))
      const pos = at(t).add(vector(Math.sin(angle) * offset, 0, Math.cos(angle) * offset))
      add('bud', pos, size * 0.48, size * 0.76, size * 0.45, pick(palette), angle, 0.31 + 0.4 * t)
      if (i % 3 === 0) {
        add('leaf', pos, size * 0.34, size * 0.86, size * 0.27, palette[1], angle, 2.55)
      }
    }
  }

  for (const side of [-1, 1]) {
    const pt = (x, y, z) => vector(x * side, y, z)
    const foot = vessel(4.04 * side, -3.68, 0.78, 0.501, 0xe38c61, 0xc87550)
    const trunk = bough(
      [
        foot,
        pt(3.96, 1.04, -3.64),
        pt(3.78, 1.3, -3.75),
        pt(4.09, 1.75, -3.85),
        pt(4.17, 2.21, -3.73),
        pt(3.96, 2.65, -3.58),
        pt(3.84, 3.3, -3.7),
        pt(3.35, 3.78, -3.65),
        pt(2.91, 3.94, -3.51),
      ],
      0.137,
      0.052,
      0x866451,
      11
    )
    for (const offset of [0, 2.8]) {
      const vine = []
      for (let i = 0; i <= 20; i++) {
        const t = i / 20,
          a = t * 11 + offset + side,
          r = 0.134 - 0.078 * t
        vine.push(trunk.getPoint(t).add(vector(Math.sin(a) * r, 0, Math.cos(a) * r)))
      }
      bough(vine, offset ? 0.053 : 0.084, 0.023, offset ? 0x6c5349 : 0x977660)
    }
    // The main training wires fan across the back window, along the aisle and over the visitor.
    const arms = [
      [
        trunk.getPoint(0.66),
        pt(3.28, 3.26, -3.69),
        pt(2.44, 3.59, -3.83),
        pt(1.77, 3.92, -3.9),
        pt(0.77, 3.99, -3.65),
      ],
      [
        trunk.getPoint(0.56),
        pt(4.39, 3.12, -3.04),
        pt(4.13, 3.98, -2.45),
        pt(3.17, 4.04, -2.09),
        pt(2.4, 4.17, -1.78),
      ],
      [
        trunk.getPoint(0.74),
        pt(3.71, 3.78, -2.91),
        pt(3.42, 4.13, -1.01),
        pt(3.59, 4.23, 0.92),
        pt(2.86, 4.28, 2.46),
        pt(1.71, 4.3, 3.14),
        pt(0.23, 4.26, 3.41),
      ],
      [trunk.getPoint(0.83), pt(2.41, 3.82, -3.22), pt(1.71, 4.02, -2.33), pt(0.97, 4.2, -1.71)],
    ]
    arms.forEach((controls, arm) => {
      const branch = bough(controls, 0.087, 0.018, 0x785b48, 8)
      const n = [8, 8, 19, 6][arm]
      for (let j = 0; j < n; j++) {
        const t = 0.15 + (0.85 * (j + 1)) / n
        const joint = branch.getPoint(t)
        const tip = joint.clone().add(vector(vary(0.28), vary(0.08), vary(0.33)))
        bough([joint, tip], 0.022, 0.007, 0x527343, 5)
        leaves(joint, 12, 0.35)
        leaves(tip, 12, 0.28)
        const palette = random() < 0.46 ? lilac : periwinkle
        const h = 0.59 + random() * 0.67
        const drops = j % 3 === 1 ? 3 : 2
        for (let k = 0; k < drops; k++) {
          const head = tip.clone().add(vector(k * 0.126 * side, -0.035 * k, vary(0.097)))
          if (k) bough([tip, head], 0.008, 0.005, 0x516038, 3)
          const clearance = Math.abs(head.x) < 1.35 ? 3.07 : 2.55
          const length = Math.min(
            h * (k === 0 ? 1 : 0.74 + vary(0.16)),
            head.y - clearance + vary(0.055)
          )
          pendant(head, length, palette)
        }
      }
    })
    bouquet(side * 3.09, -3.64, false)
    bouquet(side * 2.54, -3.75, true)
    vessel(side * 4.47, -3.13, 0.44, 0.172, 0x61988d, 0xe3a555, false)
    vessel(side * 4.13, -3.01, 0.26, 0.158, 0xd69b5b, 0xbc693d, false)
    vessel(side * 3.48, -3.13, 0.33, 0.16, 0xb6674d, 0xe7a06e, false)
  }

  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  group.add(new T.Mesh(geometry, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })))
  for (const [form, batch] of Object.entries(batches)) {
    const mesh = new T.InstancedMesh(
      forms[form],
      new T.MeshLambertMaterial({ side: form === 'leaf' ? T.DoubleSide : T.FrontSide }),
      batch.length
    )
    batch.forEach(([matrix, col], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, paint.set(col))
    })
    group.add(mesh)
  }
  for (const mesh of group.children) {
    mesh.castShadow = mesh.receiveShadow = true
  }
  return group
}
