import { daylight } from './light.js'
import * as T from 'three'
import { estate, dispose, roomX, roomAt } from './estate.js'
import { chapters } from './story.js'
import { cue } from './audio.js'
const clamp = T.MathUtils.clamp
export function gameView(root, save, use, location, options) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  const camera = new T.PerspectiveCamera(65, 1, 0.04, 130)
  const canvas = renderer.domElement
  const light = daylight(renderer, camera)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const pins = document.createElement('div')
  pins.className = 'pins'
  root.replaceChildren(canvas, pins)
  let env,
    paused = true,
    stamp = 0,
    yaw = 0,
    pitch = -0.1,
    lastRoom = '',
    stepTime = 0,
    target,
    drag,
    closest,
    focus
  let redraw = true,
    hidePinsUntil = 0
  const keys = new Set(),
    cameraPos = camera.position,
    vector = new T.Vector3()
  function resize() {
    redraw = true
    camera.aspect = innerWidth / innerHeight
    camera.fov = clamp(78 / camera.aspect ** 0.32, 54, 88)
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.55, Math.sqrt(2050000 / (innerWidth * innerHeight)))
    )
    renderer.setSize(innerWidth, innerHeight)
    light.resize()
    if (env) light.draw(env.scene, env.chapter, options.lighting)
  }
  resize()
  window.addEventListener('resize', resize)
  function load(ch, r = 1) {
    hidePinsUntil = 0
    if (env?.chapter !== ch) {
      if (env) dispose(env.scene)
      env = estate(ch, save)
      env.chapter = ch
      renderer.shadowMap.needsUpdate = true
      pins.replaceChildren()
      for (const item of env.items) {
        const button = document.createElement('button')
        button.className = 'pin ' + item.kind
        button.innerHTML = '<i></i><span>' + item.name + '</span>'
        button.ariaLabel = item.name
        button.onclick = () => {
          if (!paused) use(item)
        }
        // Use generous 3D hit boxes so the prop itself works as well as its marker.
        const center = item.at.clone()
        center.y = item.kind === 'tool' ? 1.36 : item.kind === 'seed' ? 1.18 : 0.95
        if (item.kind === 'tool') center.z -= 0.33
        const size = {
          tool: [2.8, 1.16, 1.06],
          seed: [0.86, 0.81, 0.44],
          clue: [1.43, 0.5, 0.76],
          gate: [1.82, 1.29, 1],
        }[item.kind]
        item.bounds = new T.Box3().setFromCenterAndSize(center, new T.Vector3(...size))
        item.el = button
        pins.append(button)
      }
    }
    lastRoom = ''
    warp(r)
    frame(0)
  }
  function warp(r) {
    redraw = true
    hidePinsUntil = 0
    target = null
    focus = null
    if (r === 3) {
      cameraPos.set(0, 1.67, 12.6)
      yaw = 0
      pitch = -0.117
    } else {
      const offset = r !== 1 ? (r === 0 ? 0.96 : -0.96) : [0, 0.38, -1.15, 0.72, -0.96, 0.2][env.chapter]
      cameraPos.set(roomX(r) + offset, 1.67, 3.76)
      yaw = Math.atan2(offset, 6.35)
      pitch = -0.047
    }
  }
  function lookAt(item) {
    if (!item) return
    const { x, z } = item.at
    warp(item.room)
    cameraPos.x = roomX(item.room)
    if (z > 5) {
      cameraPos.z = 9.39
      cameraPos.x = roomX(item.room)
    } else if (z > 1) {
      cameraPos.z = 0
    } else cameraPos.z = 1.5
    yaw = Math.atan2(cameraPos.x - x, cameraPos.z - z)
    pitch = -0.16
    focus = item
  }
  const clear = () => {
    keys.clear()
    target = null
    drag = null
  }
  window.addEventListener('blur', clear)
  window.addEventListener('keydown', (e) => {
    if (paused || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'KeyE' && !e.repeat && closest) {
      use(closest)
      return
    }
    keys.add(e.code)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  canvas.onpointerdown = (e) => {
    if (paused) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, yaw, pitch, id: e.pointerId, moved: false }
    target = null
  }
  canvas.onpointermove = (e) => {
    if (paused || !drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (Math.hypot(dx, dy) > 3) drag.moved = true
    if (drag.moved) {
      redraw = true
      yaw = drag.yaw + dx * 0.0046 * options.sensitivity
      pitch = clamp(drag.pitch + dy * 0.0046 * options.sensitivity, -1.37, 1.29)
      focus = null
    }
  }
  canvas.onpointerup = (e) => {
    if (!drag || paused || e.pointerId !== drag.id) return
    if (!drag.moved) {
      vector
        .set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5)
        .unproject(camera)
        .sub(cameraPos)
        .normalize()
      const ray = new T.Ray(cameraPos, vector)
      const point = new T.Vector3()
      let nearest,
        dist = Infinity
      for (const item of env.items) {
        if (item.el.hidden || !ray.intersectBox(item.bounds, point)) continue
        const d = point.distanceTo(cameraPos)
        if (d < dist) {
          nearest = item
          dist = d
        }
      }
      if (nearest) {
        drag = null
        use(nearest)
        return
      }
      if (vector.y < -0.04)
        target = vector
          .multiplyScalar(-cameraPos.y / vector.y)
          .add(cameraPos)
          .clone()
    }
    drag = null
  }
  canvas.onpointercancel = clear
  function canWalk(x, z) {
    return (
      x >= -14.64 &&
      x <= 14.64 &&
      z >= -4.62 &&
      z <= 13.59 &&
      !env.obstacles.some((o) => Math.abs(o.x - x) < o.w + 0.26 && Math.abs(o.z - z) < o.d + 0.26)
    )
  }
  function walk(dt) {
    const down = (k) => Number(keys.has(k)),
      lr = down('KeyD') - down('KeyA'),
      fb = down('KeyW') - down('KeyS')
    yaw += dt * 1.77 * (down('ArrowLeft') - down('ArrowRight'))
    pitch = clamp(pitch + dt * 1.22 * (down('ArrowUp') - down('ArrowDown')), -1.37, 1.29)
    let dx = lr * Math.cos(yaw) - fb * Math.sin(yaw),
      dz = -lr * Math.sin(yaw) - fb * Math.cos(yaw)
    if (lr || fb) {
      focus = null
      target = null
    }
    if (target) {
      dx = target.x - cameraPos.x
      dz = target.z - cameraPos.z
    }
    const len = Math.hypot(dx, dz)
    if (len < 0.08) {
      target = null
      return
    }
    const speed = Math.min(len, (down('ShiftLeft') ? 5.8 : 3.15) * dt)
    dx = (dx / len) * speed
    dz = (dz / len) * speed
    const { x, z } = cameraPos
    if (canWalk(x + dx, z)) cameraPos.x += dx
    if (canWalk(cameraPos.x, z + dz)) cameraPos.z += dz
    const dist = Math.hypot(x - cameraPos.x, z - cameraPos.z)
    if (dist < 0.001) target = null
    stepTime += dist
    if (stepTime > 1.72) {
      stepTime = 0
      cue('step')
    }
  }
  function frame(dt) {
    redraw = false
    walk(dt)
    const r = roomAt(cameraPos.x),
      out = cameraPos.z > 5.02
    const name = out ? 'Garden Terrace' : chapters[env.chapter].rooms[r]
    if (name !== lastRoom) {
      lastRoom = name
      location(name, out ? 3 : r)
    }
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    env.update(performance.now() * 0.001, dt, options.motion)
    closest = null
    let best = Infinity
    for (const item of env.items) {
      const { el, at, kind, id } = item,
        d = at.distanceTo(cameraPos)
      const seen =
        kind === 'seed'
          ? save.seeds.includes(id)
          : kind === 'clue'
            ? save.clues.includes(id)
            : kind === 'tool'
              ? save.grown.includes(id)
              : save.unlocked > id
      vector.copy(at).project(camera)
      const visible =
        (out ? at.z > 5 : at.z < 5 && item.room === r) &&
        vector.z < 1 &&
        vector.z > 0 &&
        Math.abs(vector.x) < 0.98 &&
        Math.abs(vector.y) < 0.93 &&
        (options.pins || d < 2.8 || focus === item)
      el.hidden = !visible || performance.now() < hidePinsUntil
      if (!visible) continue
      const left = (vector.x + 1) * 50 + '%',
        top = (1 - vector.y) * 50 + '%'
      if (el.style.left !== left) el.style.left = left
      if (el.style.top !== top) el.style.top = top
      const score = Math.hypot(vector.x, vector.y) + d * 0.032
      if (score < best) {
        best = score
        closest = item
      }
      el.classList.toggle('seen', seen)
      el.classList.toggle('focus', focus === item || (d < 2.35 && Math.abs(vector.x) < 0.44))
      el.classList.toggle('nearEdge', vector.x > 0.54)
      el.classList.toggle('leftEdge', vector.x < -0.54)
    }
    light.draw(env.scene, env.chapter, options.lighting)
  }
  renderer.setAnimationLoop((ms) => {
    if (!env || paused || document.hidden) {
      stamp = ms
      return
    }
    const moving = keys.size || target || drag
    // Idle pollen needs fewer frames than walking. A still scene can sleep.
    if (!moving && !redraw && (!options.motion || ms - stamp < 39)) return
    frame(Math.min(0.095, (ms - stamp) / 1000))
    stamp = ms
  })
  return {
    load,
    warp,
    invalidate: () => {
      if (env) env.chapter = -1
    },
    find: (kind, id) => lookAt(env.items.find((i) => i.kind === kind && i.id === id)),
    restoreGlass: () => env.restoreGlass(),
    grow: (id) => {
      const station = env.items.find((i) => i.kind === 'tool' && i.id === id)
      cameraPos.set(station.at.x - 0.72, 1.67, station.at.z + 1.67)
      yaw = 0.025
      pitch = 0.03
      focus = null
      hidePinsUntil = performance.now() + (options.motion ? 1850 : 0)
      env.grow(id, true)
    },
    pause: (v) => {
      redraw = true
      paused = v
      root.inert = v
      clear()
    },
    press: (key, v) => (v ? keys.add(key) : keys.delete(key)),
  }
}
