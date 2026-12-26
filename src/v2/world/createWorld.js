import * as THREE from "three"
import { createKit, disposeGeometries, line, splitShadow } from "./kit"
import { BUILDERS, PROPS } from "./stations"

/** Where the visitor waits, just under the headline. */
const START_V = -7.15
const RISE = 0.6 // sine of the camera's elevation
const FALL = Math.sqrt(1 - RISE * RISE)
const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
const damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt))

/** Floor position from screen-style coordinates: u to the right, v up. */
function floor(u, v, out = new THREE.Vector3()) {
  const sum = (-v * Math.SQRT2) / RISE
  const diff = u * Math.SQRT2
  return out.set((sum + diff) / 2, 0, (sum - diff) / 2)
}
const toU = (p) => (p.x - p.z) / Math.SQRT2
const toV = (p) => (-(p.x + p.z) * RISE) / Math.SQRT2

/** Station and prop positions: u is a share of the half width so nothing leaves the screen. */
const WIDE = {
  paper: [-0.77, 3.9], review: [-0.41, 7.1], compute: [0.36, 7.2], xray: [0.77, 4.1],
  robot: [0.78, -3.5], camera: [0.44, -7.7], voice: [-0.44, -7.5], partner: [-0.78, -3.3],
}
const WIDE_PROPS = { books: [-0.97, 8], mug: [0.99, 0.2], stairs: [0.98, 9.4], plant: [-0.99, 0.2] }
const TALL_ORDER = ["review", "compute", "paper", "xray", "partner", "robot", "voice", "camera"]

export function createWorld(host, { labels, onPick, onHover, reduced }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%"
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
  const sky = new THREE.HemisphereLight("#ffffff", "#e9dff5", 2.1)
  const sun = new THREE.DirectionalLight("#fff6e6", 2.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 2.5
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  scene.add(sky, sun, sun.target)

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), splitShadow(new THREE.ShadowMaterial({ color: "#2a1745" })))
  ground.receiveShadow = true
  scene.add(ground)

  // Stations ------------------------------------------------------------------
  const stations = {}
  for (const [id, build] of Object.entries(BUILDERS)) {
    const kit = createKit()
    const made = build(kit)
    const flag = kit.group(kit.cyl(0.06, 0.06, 2.6, "ink"), kit.ball(0.12, "white", 0, 2.66, 0))
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.06).translate(0.6, 0, 0), new THREE.MeshStandardMaterial({ roughness: 0.8 }))
    cloth.position.y = 2.2
    cloth.castShadow = true
    flag.add(cloth)
    flag.position.set(2.5, 0.1, 2)
    flag.rotation.y = Math.PI / 4
    flag.scale.setScalar(0.001)
    made.group.add(flag)
    made.group.traverse((o) => { o.userData.station = id })
    scene.add(made.group)
    stations[id] = { ...made, id, kit, flag, cloth, flagSize: 0, call: null, mood: 0, hot: 0 }
  }
  const ids = Object.keys(stations)

  const propKit = createKit()
  const props = {}
  for (const name of Object.keys(WIDE_PROPS)) {
    props[name] = PROPS[name](propKit)
    scene.add(props[name])
  }

  // Stepping tiles: the route the visitor takes around the headline
  const tiles = Array.from({ length: 44 }, (_, i) => propKit.box(0.72, 0.05, 0.72, ["grey", "grey", "gold", "grey"][i % 4], 0, 0, 0, 0.02))
  scene.add(...tiles)

  // The visitor -----------------------------------------------------------------
  const youKit = createKit()
  const you = youKit.person({ skin: "skinA", shirt: "pink", bag: "gold" })
  you.scale.setScalar(1.12)
  scene.add(you)
  const target = youKit.ring(0.42, 0.06, "pink")
  target.rotation.x = Math.PI / 2
  target.castShadow = false
  scene.add(target)
  const walk = { u: 0, v: START_V, toU: 0, toV: START_V, moving: false, step: 0 }

  // State ---------------------------------------------------------------------
  let W = 1
  let H = 1
  let tall = false
  let lean = false
  let viewH = 21
  let ringU = 9
  let ringV = 6.4
  let focused = null
  let hovered = null
  const split = { x: 100, slant: 0 }
  const view = { u: 0, v: 0, h: 21, spin: 0 }
  const pointer = { x: 0, y: 0, inside: false }
  const spot = new THREE.Vector3()
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  const temp = new THREE.Vector3()
  const aim = new THREE.Vector3()

  const home = () => ({ u: 0, v: 0, h: viewH })

  function layout() {
    const rect = host.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const first = W === 1
    W = rect.width
    H = rect.height
    tall = W < 768
    viewH = tall ? (15.4 * H) / W : Math.max(21, (27 * H) / W, (21 * 800) / H)
    const half = (viewH * W) / H / 2
    ids.forEach((id) => {
      const s = stations[id]
      if (tall) {
        const i = TALL_ORDER.indexOf(id)
        const row = Math.floor(i / 2)
        // The headline takes the first 430px, the stations share the rest.
        const top = viewH / 2 - (430 / H) * viewH - 3
        const bottom = -viewH / 2 + 3.4
        floor((i % 2 ? 1 : -1) * 3.75, top + ((bottom - top) * row) / 3 - (i % 2 ? 0.9 : 0), s.group.position)
        s.group.scale.setScalar(0.86)
      } else {
        floor(WIDE[id][0] * half, (WIDE[id][1] * viewH) / 21, s.group.position)
        s.group.scale.setScalar(1.16)
      }
    })
    for (const [name, [u, v]] of Object.entries(WIDE_PROPS)) {
      props[name].visible = !tall && half > 13
      floor(u * half, (v * viewH) / 21, props[name].position)
    }
    ringU = clamp(half * 0.5, 7.4, 10)
    ringV = (6.4 * viewH) / 21
    tiles.forEach((tile, i) => {
      const angle = (i / tiles.length) * Math.PI * 2
      // Leave a gap where the headline and the top stations are
      tile.visible = !tall && !(Math.sin(angle) > 0.3 && Math.abs(Math.cos(angle)) < 0.86)
      floor(Math.cos(angle) * ringU, Math.sin(angle) * ringV, tile.position)
    })
    if (first) {
      Object.assign(view, home())
      walk.v = walk.toV = tall ? toV(stations.paper.group.position) + 2.6 : (START_V * viewH) / 21
    }
    const reach = Math.max(half, viewH / 2 / RISE) + 6
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 120 })
    sun.shadow.camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lean ? 1 : 2))
    renderer.setSize(W, H, false)
    if (!running) frame(performance.now())
  }

  function walkTo(u, v) {
    walk.toU = u
    walk.toV = v
    walk.moving = true
    target.scale.setScalar(1.6)
    if (reduced) {
      walk.u = u
      walk.v = v
      walk.moving = false
    }
  }

  function pick(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect()
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, 1 - ((clientY - rect.top) / rect.height) * 2)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(ids.map((id) => stations[id].group), true)[0]
    ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), spot)
    return hit?.object.userData.station || null
  }

  function hover(id) {
    if (hovered === id) return
    hovered = id
    onHover(id)
    renderer.domElement.style.cursor = id ? "pointer" : ""
  }

  // Pointer: point, click, walk, or drag to turn the floor -----------------------
  let press = null
  const onMove = (e) => {
    pointer.inside = true
    if (press) {
      const dx = e.clientX - press.x
      if (Math.abs(dx) > 5) press.dragged = true
      if (press.dragged && !focused) {
        press.spin = clamp((-dx / W) * 1.6, -0.55, 0.55)
        hover(null)
      }
      return
    }
    if (e.pointerType === "touch") return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    const id = pick(e.clientX, e.clientY)
    if (!focused) hover(id)
  }
  const onDown = (e) => {
    if (e.button === 0) press = { x: e.clientX, y: e.clientY, dragged: false, spin: 0 }
  }
  const onUp = (e) => {
    if (!press) return
    const { dragged } = press
    press = null
    if (dragged || e.type === "pointercancel") return
    const id = pick(e.clientX, e.clientY)
    if (id) onPick(id)
    else if (focused) onPick(null)
    else walkTo(clamp(toU(spot), -40, 40), toV(spot))
  }
  const onLeave = () => {
    pointer.inside = false
    if (!focused) hover(null)
  }
  const el = renderer.domElement
  el.addEventListener("pointermove", onMove)
  el.addEventListener("pointerdown", onDown)
  el.addEventListener("pointerleave", onLeave)
  window.addEventListener("pointerup", onUp)
  window.addEventListener("pointercancel", onUp)

  // Frame ---------------------------------------------------------------------
  // Slow device: after about a second of low frame rates, drop resolution and shadow updates
  let slow = 0
  let frames = 0
  function watchSpeed(ms) {
    if (lean || ms > 250) return
    slow = ms > 30 ? slow + 1 : Math.max(0, slow - 1)
    if (slow < 40) return
    lean = true
    renderer.shadowMap.autoUpdate = false
    layout()
  }

  let running = false
  let raf = 0
  let last = performance.now()
  let clock = 0

  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05)
    last = now
    if (!reduced) clock += dt
    const snap = reduced ? 1000 : 1

    // Camera
    let goal = home()
    if (focused) {
      const p = stations[focused].group.position
      const h = tall ? 13 : 11.5
      const cx = tall ? 0.5 : 0.31
      const cy = tall ? Math.min(0.5, (window.innerHeight * 0.3) / H) : 0.62
      const h2 = tall ? (h * H) / W : h
      goal = { u: toU(p) - (cx - 0.5) * ((h2 * W) / H), v: toV(p) - (0.5 - cy) * h2, h: h2 }
    }
    view.u = damp(view.u, goal.u + (focused ? 0 : pointer.x * 0.35), 4 * snap, dt || 0.016)
    view.v = damp(view.v, goal.v - (focused ? 0 : pointer.y * 0.25), 4 * snap, dt || 0.016)
    view.h = damp(view.h, goal.h, 4 * snap, dt || 0.016)
    view.spin = damp(view.spin, press?.spin || 0, 5 * snap, dt || 0.016)
    const halfH = view.h / 2
    const halfW = (halfH * W) / H
    Object.assign(camera, { left: -halfW, right: halfW, top: halfH, bottom: -halfH })
    camera.updateProjectionMatrix()
    floor(view.u, view.v, aim)
    const a = Math.PI / 4 + view.spin
    camera.position.set(aim.x + Math.sin(a) * FALL * 80, RISE * 80, aim.z + Math.cos(a) * FALL * 80)
    camera.lookAt(aim)
    sun.position.set(-14, 34, 16)

    // Each station acts out the side of the line it stands on, and blends while the line crosses it
    const ratio = renderer.getPixelRatio()
    const middle = (split.x / 100) * W
    line.value.set((middle - split.slant) * ratio, (middle + split.slant) * ratio, H * ratio)
    camera.updateMatrixWorld()
    const unit = W / (halfW * 2)
    for (const id of ids) {
      const s = stations[id]
      temp.copy(s.group.position)
      temp.y = 1
      temp.project(camera)
      const x = (temp.x * 0.5 + 0.5) * W
      const lineX = middle + split.slant * temp.y
      const m = clamp((x - lineX) / (unit * 3.6) + 0.5, 0, 1)
      s.mood = reduced ? Math.round(m) : m * m * (3 - 2 * m)
      s.hot = damp(s.hot, hovered === id || focused === id ? 1 : 0, 8 * snap, dt || 0.016)
      s.group.position.y = s.hot * (focused ? 0 : 0.35)
      s.flagSize = damp(s.flagSize, s.call ? 1 : 0.001, 6 * snap, dt || 0.016)
      s.flag.scale.setScalar(s.flagSize)
      s.cloth.rotation.y = Math.sin(clock * 3 + s.group.position.x) * 0.18
      s.tick(clock + s.group.position.x, s.mood, reduced ? 0 : s.hot)
    }
    // Visitor: rounds the headline instead of cutting through it
    if (walk.moving) {
      let du = walk.toU - walk.u
      let dv = walk.toV - walk.v
      const left = Math.hypot(du, dv / RISE)
      const speed = Math.min(left, (left > 9 ? 11 : 7) * dt)
      if (!tall && left > 5) {
        const from = Math.atan2(walk.v / ringV, walk.u / ringU)
        const to = Math.atan2(walk.toV / ringV, walk.toU / ringU)
        const turn = Math.atan2(Math.sin(to - from), Math.cos(to - from))
        const near = Math.hypot(walk.u / ringU, walk.v / ringV)
        if (Math.abs(turn) > 0.35) {
          du = -Math.sin(from) * ringU * Math.sign(turn) + (near < 1 ? Math.cos(from) * ringU * 0.8 : 0)
          dv = Math.cos(from) * ringV * Math.sign(turn) + (near < 1 ? Math.sin(from) * ringV * 0.8 : 0)
        }
      }
      const n = Math.hypot(du, dv / RISE) || 1
      walk.u += (du / n) * speed
      walk.v += (dv / n) * speed
      floor(du, dv, temp)
      const face = Math.atan2(temp.x, temp.z)
      const d = Math.atan2(Math.sin(face - you.rotation.y), Math.cos(face - you.rotation.y))
      you.rotation.y += d * (1 - Math.exp(-12 * dt))
      walk.step += dt * 11
      if (left < 0.12) walk.moving = false
    }
    floor(walk.u, walk.v, you.position)
    const swing = walk.moving ? Math.sin(walk.step) * 0.75 : 0
    you.position.y = walk.moving ? Math.abs(Math.sin(walk.step)) * 0.12 : 0
    you.legL.rotation.x = swing
    you.legR.rotation.x = -swing
    you.armL.rotation.x = -swing
    you.armR.rotation.x = swing
    floor(walk.toU, walk.toV, target.position).y = 0.05
    target.scale.setScalar(damp(target.scale.x, walk.moving ? 1 : 0.001, 9, dt))

    // The big camera watches the pointer on the light side and the visitor on the dark side
    const cam = stations.camera
    cam.group.updateMatrixWorld()
    if (cam.mood > 0.5 || !pointer.inside) temp.copy(you.position)
    else temp.copy(spot)
    temp.y = 1
    cam.look ||= temp.clone()
    cam.look.lerp(temp, 1 - Math.exp(-5 * (dt || 1)))
    cam.head.lookAt(cam.look)
    cam.cone.scale.z = clamp(cam.head.getWorldPosition(aim).distanceTo(cam.look) / 5.6, 0.6, 3.4)

    renderer.render(scene, camera)

    // HTML labels ride above their stations
    for (const id of ids) {
      const label = labels[id]
      if (!label) continue
      const s = stations[id]
      temp.copy(s.group.position)
      temp.y += s.top * s.group.scale.y * 0.94
      temp.project(camera)
      const x = clamp((temp.x * 0.5 + 0.5) * W, 26, W - 26)
      const y = clamp((0.5 - temp.y * 0.5) * H, tall ? 26 : 96, H - 26)
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
    }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop)
    watchSpeed(now - last)
    frames += 1
    if (lean) renderer.shadowMap.needsUpdate = frames % 4 === 0
    frame(now)
  }
  function setRunning(next) {
    if (next === running) return
    running = next
    cancelAnimationFrame(raf)
    if (next) {
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
  }

  const resize = new ResizeObserver(layout)
  resize.observe(host)
  layout()
  let onScreen = true
  const sync = () => setRunning(onScreen && !document.hidden)
  const seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    sync()
  })
  seen.observe(host)
  document.addEventListener("visibilitychange", sync)
  sync()

  const FLAG = { ally: "#ffc021", adversary: "#e8306f", depends: "#a4dbf5" }

  return {
    /** x is a share of the width (0..100); slant leans the line, in CSS pixels. */
    setLine(x, slant) {
      split.x = x
      split.slant = slant
    },
    setCalls(calls) {
      ids.forEach((id) => {
        stations[id].call = calls[id] || null
        if (calls[id]) stations[id].cloth.material.color.set(FLAG[calls[id]])
      })
    },
    focus(id) {
      focused = id
      if (id) {
        hover(null)
        const p = stations[id].group.position
        walkTo(toU(p) + (tall ? 0.4 : 0.6), toV(p) - (tall ? 2.6 : 3.1))
      }
    },
    hover(id) {
      if (!focused) hover(id)
    },
    dispose() {
      setRunning(false)
      resize.disconnect()
      seen.disconnect()
      document.removeEventListener("visibilitychange", sync)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      ids.forEach((id) => stations[id].kit.dispose())
      propKit.dispose()
      youKit.dispose()
      disposeGeometries()
      renderer.dispose()
      el.remove()
    },
  }
}
