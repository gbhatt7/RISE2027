import * as THREE from "three"
import { nightOnly } from "./kit"

const { sin, cos, PI, abs, max, min } = Math
const wrap = (n) => n - Math.floor(n)
const ease = (n) => n * n * (3 - 2 * n)

/**
 * Each builder gets its own kit and returns { group, top, tick }.
 * tick(t, m, hot): t seconds, m mood (0 ally .. 1 adversary), hot 0..1 while pointed at or open.
 */

/** A model drafts the thesis: pages arc onto a tidy pile, or spill over the floor. */
function paper(k) {
  const g = k.group(k.box(5.4, 0.14, 5, "gold", 0, 0, 0, 0.06))
  g.add(k.box(3.5, 0.16, 1.7, "white", -0.3, 1.0, -0.7), k.box(0.16, 1, 1.5, "ink", -1.8, 0.1, -0.7), k.box(0.16, 1, 1.5, "ink", 1.2, 0.1, -0.7))
  const lid = k.group(k.box(1.8, 1.2, 0.1, "ink", 0, 0, 0), k.box(1.6, 1, 0.04, "screen", 0, 0.1, 0.06, 0.02))
  lid.position.set(-0.4, 1.2, -1.1)
  lid.rotation.x = -0.2
  for (let i = 0; i < 4; i += 1) lid.add(k.box([1.2, 0.9, 1.3, 0.6][i], 0.07, 0.03, i === 0 ? "pink" : "violet", [0, -0.15, 0.05, -0.3][i], 0.84 - i * 0.2, 0.09, 0.01))
  g.add(lid, k.box(1.8, 0.07, 0.8, "grey", -0.4, 1.16, -0.58))
  for (let i = 0; i < 6; i += 1) g.add(k.box(1.05, 0.07, 1.3, i % 2 ? "white" : "grey", 1.75, 0.14 + i * 0.075, 1.2, 0.02))
  // A pencil as tall as the scholar
  const pencil = k.group(k.cyl(0.2, 0.2, 2.6, "orange", 0, 0.5, 0, 6), k.cyl(0.2, 0.02, 0.5, "skinC", 0, 0, 0, 6), k.cyl(0.21, 0.21, 0.22, "grey", 0, 3.1, 0, 6), k.cyl(0.2, 0.2, 0.26, "pink", 0, 3.32, 0, 12))
  pencil.position.set(-2.1, 0.1, -1.5)
  pencil.rotation.set(0.12, 0, 0.16)
  g.add(pencil)
  const who = k.person({ skin: "skinB", shirt: "sky", bun: true })
  who.position.set(-1.1, 0.14, 1.1)
  who.rotation.y = PI * 0.92
  g.add(who)
  const sheets = Array.from({ length: 7 }, () => k.box(0.8, 0.03, 1.05, "white", 0, 0, 0, 0.01))
  g.add(...sheets)
  return {
    group: g,
    top: 3.4,
    tick(t, m, hot) {
      sheets.forEach((s, i) => {
        const p = wrap(t * (0.16 + hot * 0.12) + i / sheets.length)
        const e = ease(p)
        const mess = m * (i % 2 ? 1 : 1.5)
        s.position.set(-0.4 + e * (2.15 - m * i * 0.7), 2 + sin(p * PI) * 1.7 - e * (1.4 + m * 0.35), -1 + e * (2.2 + mess * 0.9))
        s.rotation.set(sin(p * PI) * -0.9, e * (0.2 + mess * i), sin(p * PI * 2) * 0.5)
        s.scale.setScalar(min(1, p * 9, (1 - p) * 9 + 0.001))
      })
      who.armR.rotation.x = -0.9 - sin(t * 3) * 0.12 - m * 1.5
      who.armL.rotation.x = -0.9 + sin(t * 3) * 0.12 - m * 1.5
      pencil.position.y = 0.1 + hot * abs(sin(t * 5)) * 0.35
    },
  }
}

/** A robot reviews a poster while its author waits. At night the poster gets a cross. */
function review(k) {
  const g = k.group(k.box(5.6, 0.14, 4.4, "sky", 0, 0, 0, 0.06))
  g.add(k.box(0.14, 3.4, 0.14, "ink", -1.7, 0.1, -1.2), k.box(0.14, 3.4, 0.14, "ink", 1.7, 0.1, -1.2), k.box(3.9, 2.5, 0.16, "white", 0, 1.1, -1.1), k.box(3.5, 0.32, 0.05, "violet", 0, 3.08, -1, 0.02))
  const bars = [0.6, 1, 0.75, 1.35, 1.1].map((h, i) => {
    const b = k.box(0.26, 1, 0.12, ["gold", "orange", "pink", "gold", "violet"][i], -1.45 + i * 0.36, 1.35, -0.96, 0.02)
    b.geometry = b.geometry.clone().translate(0, 0.5, 0)
    b.position.y = 1.35
    return { b, h }
  })
  g.add(...bars.map((x) => x.b))
  for (let i = 0; i < 4; i += 1) g.add(k.box([1.1, 0.9, 1.1, 0.7][i], 0.08, 0.04, "grey", 1.05 - (1.1 - [1.1, 0.9, 1.1, 0.7][i]) / 2, 2.6 - i * 0.28, -0.99, 0.01))
  const cross = k.group(k.box(2.6, 0.24, 0.1, "pink", 0, -0.12, 0), k.box(2.6, 0.24, 0.1, "pink", 0, -0.12, 0))
  cross.children[0].rotation.z = PI / 4
  cross.children[1].rotation.z = -PI / 4
  cross.position.set(0, 2.25, -0.85)
  g.add(cross)
  const who = k.person({ skin: "skinC", shirt: "pink" })
  who.position.set(-1.9, 0.14, 0.4)
  who.rotation.y = 0.8
  const bot = k.robot("white")
  bot.position.set(1.3, 0.14, 1)
  bot.rotation.y = PI * 1.12
  const lens = k.group(k.ring(0.42, 0.075, "ink", 0, 0.42, 0), k.cyl(0.05, 0.05, 0.5, "orange", 0, -0.5, 0))
  lens.position.set(0, -0.6, 0)
  lens.rotation.x = PI * 0.6
  bot.armL.add(lens)
  g.add(who, bot)
  return {
    group: g,
    top: 3.7,
    tick(t, m, hot) {
      bars.forEach(({ b, h }, i) => {
        b.scale.y = h * (1 - m * 0.55) * (0.88 + 0.12 * sin(t * (2 + hot * 4) + i))
      })
      cross.scale.setScalar(max(0.001, ease(max(0, m * 2 - 1))) * (1 + hot * 0.06 * sin(t * 6)))
      bot.position.x = 1.0 + sin(t * 0.8) * 0.5
      bot.armL.rotation.x = -1.35 + sin(t * 1.6) * 0.12
      bot.head.rotation.y = sin(t * 0.8) * 0.3
      who.armR.rotation.x = -1.7 + m * 1.6 + sin(t * 2.4) * 0.18 * (1 - m)
      who.head.rotation.x = m * 0.45
    },
  }
}

/** The GPU room: fast answers by day, heat and smoke by night. */
function compute(k) {
  const g = k.group(k.box(5.4, 0.14, 4.4, "grey", 0, 0, 0, 0.06))
  const leds = []
  const fans = []
  for (let r = 0; r < 3; r += 1) {
    const x = -1.7 + r * 1.5
    const h = [3.3, 2.7, 3.6][r]
    g.add(k.box(1.3, h, 1.4, r === 1 ? "violet" : "ink", x, 0.12, -0.9, 0.08))
    for (let i = 0; i < Math.floor(h / 0.42) - 1; i += 1) {
      const y = 0.42 + i * 0.42
      g.add(k.box(1.08, 0.3, 0.06, "grey", x, y, -0.2, 0.02))
      for (let j = 0; j < 3; j += 1) {
        const led = k.box(0.13, 0.1, 0.05, "glow", x - 0.36 + j * 0.2, y + 0.1, -0.15, 0.02)
        leds.push(led)
        g.add(led)
      }
    }
    const fan = k.group(k.box(0.9, 0.05, 0.18, "gold"), k.box(0.18, 0.05, 0.9, "gold"))
    fan.position.set(x, h + 0.16, -0.9)
    fans.push(fan)
    g.add(fan)
  }
  const curve = new THREE.CatmullRomCurve3([[1.4, 0.3, -0.2], [1.9, 0.22, 0.8], [0.6, 0.22, 1.2], [0, 0.22, 0.6], [-1.4, 0.22, 1.3]].map((p) => new THREE.Vector3(...p)))
  const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.08, 8), k.mat("pink"))
  cable.castShadow = true
  const who = k.person({ skin: "skinA", shirt: "orange" })
  who.position.set(-1.7, 0.14, 1.3)
  who.rotation.y = PI * 0.8
  who.armR.add(k.cyl(0.13, 0.11, 0.24, "white", 0, -0.66, 0.1))
  const smoke = Array.from({ length: 6 }, (_, i) => k.ball(0.34, "grey", -1.7 + (i % 3) * 1.5, 0, -0.9))
  g.add(cable, who, ...smoke)
  return {
    group: g,
    top: 4,
    tick(t, m, hot) {
      fans.forEach((f) => { f.rotation.y = t * (2 + m * 9 + hot * 5) })
      leds.forEach((l, i) => { l.scale.x = sin(t * (3 + (i % 5)) + i * 2.1) > -0.2 ? 1 : 0.35 })
      smoke.forEach((s, i) => {
        const p = wrap(t * 0.28 + i / 6)
        s.position.y = 3.2 + p * 2.4
        s.scale.setScalar(max(0.001, m * sin(p * PI) * (0.7 + p)))
      })
      who.armR.rotation.x = -1.2 - max(0, sin(t * 0.9)) * 0.7 * (1 - m)
      who.armL.rotation.x = -m * 2.6
    },
  }
}

/** A scanner reads a patient before the doctor does. */
function xray(k) {
  const g = k.group(k.box(5.6, 0.14, 4.6, "pink", 0, 0, 0, 0.06))
  const gantry = k.group(k.ring(1.25, 0.42, "white", 0, 1.75, 0), k.box(2.6, 0.5, 0.9, "grey", 0, 0, 0))
  gantry.position.set(-0.5, 0.12, -0.4)
  gantry.rotation.y = PI / 2
  const halo = k.ring(1.25, 0.09, "glow", 0, 1.75, 0.4)
  const dots = k.group(...Array.from({ length: 6 }, (_, i) => k.ball(0.12, "gold", cos((i * PI) / 3) * 1.25, sin((i * PI) / 3) * 1.25, 0.42)))
  dots.position.y = 1.75
  gantry.add(halo, dots)
  g.add(gantry, k.box(3.4, 0.9, 0.7, "ink", 0.9, 0.12, -0.4))
  const bed = k.group(k.box(3.4, 0.16, 0.95, "sky", 0, 0, 0))
  const patient = k.person({ skin: "skinC", shirt: "white", trousers: "white" })
  patient.rotation.set(-PI / 2, 0, PI / 2, "YXZ")
  patient.position.set(0.9, 0.42, 0)
  bed.add(patient, k.box(0.5, 0.14, 0.7, "white", -0.75, 0.16, 0))
  bed.position.set(0.9, 1.02, -0.4)
  g.add(bed)
  const screen = k.group(k.box(1.5, 1.1, 0.1, "ink", 0, 1.15, 0), k.box(1.32, 0.92, 0.05, "screen", 0, 1.24, 0.05, 0.02), k.cyl(0.05, 0.05, 1.15, "grey"), k.cyl(0.35, 0.35, 0.08, "ink"))
  const ribs = [0, 1, 2, 3].map((i) => k.box(0.72 - i * 0.07, 0.07, 0.03, "violet", 0, 1.96 - i * 0.17, 0.09, 0.02))
  screen.add(...ribs, k.box(0.07, 0.72, 0.03, "violet", 0, 1.36, 0.1, 0.02))
  const spot = k.ball(0.1, "pink", 0.2, 1.72, 0.13)
  screen.add(spot)
  screen.position.set(-1.6, 0.12, 1.6)
  screen.rotation.y = 0.35
  const doctor = k.person({ skin: "skinB", shirt: "white", hair: "ink", bun: true })
  doctor.position.set(1.7, 0.14, 1.4)
  doctor.rotation.y = -1.9
  g.add(screen, doctor)
  return {
    group: g,
    top: 3.7,
    tick(t, m, hot) {
      bed.position.x = 0.9 - (0.5 + 0.5 * sin(t * (0.5 + hot * 0.6))) * 1.1
      dots.rotation.z = t * (0.8 + hot * 2) * (1 - m * 0.8)
      halo.scale.setScalar(1 + 0.02 * sin(t * 5))
      spot.scale.setScalar((0.8 + 0.4 * sin(t * 4)) * (1 - m) + (sin(t * 9) > 0 ? 1.6 : 0.01) * m)
      doctor.armR.rotation.x = -1.5 * (1 - m) + sin(t * 2) * 0.1
      doctor.armL.rotation.x = -2.4 * m
    },
  }
}

/** An arm on a packing line. By night the worker is left sitting on a box. */
function robot(k) {
  const g = k.group(k.box(5.6, 0.14, 4.6, "orange", 0, 0, 0, 0.06))
  g.add(k.box(4.8, 0.7, 1.1, "ink", 0, 0.12, 1.1, 0.12), k.box(4.6, 0.08, 0.95, "grey", 0, 0.8, 1.1, 0.03))
  const parcels = [0, 1, 2, 3].map((i) => k.group(k.box(0.68, 0.6, 0.68, ["gold", "sky", "pink", "white"][i]), k.box(0.7, 0.08, 0.16, "ink", 0, 0.54, 0, 0.02)))
  g.add(...parcels)
  const base = k.group(k.cyl(0.7, 0.85, 0.5, "ink"))
  base.position.set(0.5, 0.12, -0.9)
  const turn = k.group(k.cyl(0.5, 0.5, 0.4, "gold", 0, 0.5))
  const lower = k.group(k.box(0.44, 1.9, 0.44, "white", 0, 0, 0, 0.16), k.ball(0.33, "ink", 0, 0, 0))
  lower.position.y = 1
  const upper = k.group(k.box(0.36, 1.7, 0.36, "gold", 0, 0, 0, 0.14), k.ball(0.29, "ink", 0, 0, 0))
  upper.position.y = 1.9
  const claw = k.group(k.box(0.7, 0.14, 0.3, "ink"), k.box(0.1, 0.44, 0.26, "ink", -0.3, 0.05), k.box(0.1, 0.44, 0.26, "ink", 0.3, 0.05))
  claw.position.y = 1.7
  upper.add(claw)
  lower.add(upper)
  turn.add(lower)
  base.add(turn)
  g.add(base)
  const who = k.person({ skin: "skinA", shirt: "violet" })
  who.head.add(k.cyl(0.3, 0.3, 0.12, "gold", 0, 0.16, -0.02))
  g.add(who, k.box(0.8, 0.62, 0.8, "gold", -2, 0.12, -1.2))
  return {
    group: g,
    top: 2.7,
    tick(t, m, hot) {
      const s = t * (0.9 + m * 1.1 + hot * 0.6)
      parcels.forEach((p, i) => {
        const q = wrap(s * 0.09 + i / 4)
        p.position.set(-2 + q * 4, 0.88, 1.1)
        p.scale.setScalar(max(0.001, min(1, q * 10, (1 - q) * 10)))
      })
      turn.rotation.y = sin(s) * 0.7
      lower.rotation.x = 0.35 + max(0, sin(s * 2)) * 0.22
      upper.rotation.x = 1.45 + max(0, sin(s * 2)) * 0.3
      const sit = ease(m)
      who.position.set(-1.7 - sit * 0.3, 0.14 + sit * 0.02, 0.1 - sit * 0.95)
      who.rotation.y = 0.5 + sit * 0.4
      who.legL.rotation.x = -sit * 1.5
      who.legR.rotation.x = -sit * 1.5
      who.armR.rotation.x = -1.1 * (1 - sit) - 0.5 * sit + sin(t * 3) * 0.2 * (1 - sit)
      who.armL.rotation.x = -1.1 * (1 - sit) - 0.5 * sit - sin(t * 3) * 0.2 * (1 - sit)
      who.head.rotation.x = sit * 0.5
    },
  }
}

/** A camera the size of a street lamp. */
function camera(k) {
  const g = k.group()
  for (let i = 0; i < 5; i += 1) for (let j = 0; j < 5; j += 1) g.add(k.box(1, 0.14, 1, (i + j) % 2 ? "white" : "ink", -2 + i, 0, -2 + j, 0.03))
  g.add(k.cyl(0.55, 0.7, 0.3, "grey", 0, 0.14, 0), k.cyl(0.14, 0.18, 3.4, "gold", 0, 0.3, 0))
  const head = k.group()
  head.position.y = 4
  const shell = k.cyl(0.72, 0.72, 1.5, "white", 0, -0.75, 0)
  const tilt = k.group(shell, k.cyl(0.76, 0.76, 0.24, "ink", 0, 0.62, 0), k.ball(0.58, "glow", 0, 0.8, 0), k.ball(0.27, "ink", 0, 1.22, 0), k.ball(0.09, "white", 0.16, 1.42, 0.1))
  tilt.rotation.x = PI / 2
  head.add(tilt, k.box(0.5, 0.12, 1.5, "gold", 0, 0.7, 0))
  const coneGeo = new THREE.ConeGeometry(1.5, 5.2, 36, 1, true).translate(0, -2.6, 0).rotateX(-PI / 2)
  const cone = new THREE.Mesh(coneGeo, nightOnly(new THREE.MeshBasicMaterial({ color: "#ff3b5c", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })))
  cone.position.z = 0.8
  head.add(cone)
  g.add(head)
  const walkers = [
    k.person({ skin: "skinB", shirt: "orange", bag: "ink" }),
    k.person({ skin: "skinC", shirt: "sky", bun: true, bag: "pink" }),
  ]
  g.add(...walkers)
  return {
    group: g,
    top: 4.9,
    head,
    cone,
    tick(t, m) {
      walkers.forEach((w, i) => {
        const a = t * 0.4 + i * 2.7
        w.position.set(cos(a) * 1.8, 0.14, sin(a) * 1.8)
        w.rotation.y = -a
        const s = sin(t * 6 + i) * 0.5
        w.legL.rotation.x = s
        w.legR.rotation.x = -s
        w.armL.rotation.x = -s * 0.8
        w.armR.rotation.x = s * 0.8
      })
      cone.material.opacity = m * 0.17
    },
  }
}

/** A microphone that hears every language, or only one. */
function voice(k) {
  const g = k.group(k.cyl(2.7, 2.7, 0.14, "violet", 0, 0, 0, 64))
  const mic = k.group(k.pill(0.8, 0.8, "pink", 0, 3, 0), k.cyl(0.84, 0.84, 0.16, "ink", 0, 2.52, 0), k.cyl(0.13, 0.13, 1.6, "ink", 0, 0.3, 0), k.cyl(0.7, 0.85, 0.24, "gold", 0, 0.12, 0))
  for (let i = 0; i < 3; i += 1) {
    const r = k.ring(0.8, 0.035, "ink", 0, 2.95 + i * 0.26, 0)
    r.rotation.x = PI / 2
    mic.add(r)
  }
  mic.position.set(-0.5, 0, -0.7)
  g.add(mic)
  const bubble = (color, w, x, y, z) => {
    const b = k.group(k.box(w, 0.8, 0.34, color, 0, 0, 0, 0.17), k.cyl(0.16, 0.01, 0.34, color, -w * 0.25, -0.24, 0, 4))
    for (let i = 0; i < 3; i += 1) b.add(k.ball(0.085, "ink", (i - 1) * 0.28, 0.4, 0.17))
    b.home = [x, y, z]
    return b
  }
  const bubbles = [bubble("gold", 1.4, -1.7, 3.8, 0.1), bubble("sky", 1.2, -2.3, 2.3, 0.3), bubble("white", 1.1, 1.8, 1.9, 0.6)]
  const who = k.person({ skin: "skinA", shirt: "gold", bun: true })
  who.position.set(0.7, 0.14, 1.1)
  who.rotation.y = -2.5
  g.add(...bubbles, who)
  const bars = Array.from({ length: 7 }, (_, i) => {
    const b = k.box(0.2, 1, 0.2, i % 2 ? "sky" : "gold", 0, 0, 0, 0.06)
    b.geometry = b.geometry.clone().translate(0, 0.5, 0)
    b.position.set(-1.9 + i * 0.28, 0.14, 1.5)
    return b
  })
  g.add(...bars)
  return {
    group: g,
    top: 4.5,
    tick(t, m, hot) {
      bubbles.forEach((b, i) => {
        b.position.set(b.home[0], b.home[1] + sin(t * 1.5 + i * 2) * 0.16, b.home[2])
        b.rotation.y = PI / 4 + sin(t + i) * 0.12
        const quiet = i === 2 ? 0 : m
        b.scale.setScalar(max(0.001, (1 - quiet) * (1 + hot * 0.12 * sin(t * 5 + i))))
      })
      bars.forEach((b, i) => { b.scale.y = (0.3 + 0.7 * abs(sin(t * (2.5 + hot * 3) + i * 0.9))) * (1 - m * 0.8) })
      mic.rotation.z = sin(t * 1.2) * 0.03
      who.head.rotation.x = -0.12 + m * 0.5
      who.armR.rotation.x = -1.6 * (1 - m) + sin(t * 3) * 0.2
    },
  }
}

/** Lab partner or opponent: a chess game against a robot. */
function partner(k) {
  const g = k.group(k.box(5.6, 0.14, 4.6, "leaf", 0, 0, 0, 0.06))
  g.add(k.cyl(0.3, 0.5, 1, "ink", 0, 0.1, 0), k.box(2.5, 0.16, 2.5, "ink", 0, 1.05, 0))
  for (let i = 0; i < 6; i += 1) for (let j = 0; j < 6; j += 1) if ((i + j) % 2) g.add(k.box(0.37, 0.05, 0.37, "white", -0.93 + i * 0.37, 1.18, -0.93 + j * 0.37, 0.01))
  const piece = (color, tall) => {
    const p = k.group(k.cyl(0.12, 0.17, 0.12, color), k.cyl(0.055, 0.12, tall ? 0.46 : 0.24, color, 0, 0.1), k.ball(tall ? 0.12 : 0.11, color, 0, tall ? 0.64 : 0.42))
    if (tall) p.add(k.box(0.06, 0.18, 0.06, color, 0, 0.72, 0, 0.01))
    return p
  }
  const at = (p, i, j) => p.position.set(-0.93 + i * 0.37, 1.23, -0.93 + j * 0.37)
  for (const [i, j, tall] of [[0, 0, 0], [0, 2, 0], [0, 4, 1], [1, 5, 0]]) {
    const p = piece("gold", tall)
    at(p, i, j)
    g.add(p)
  }
  for (const [i, j] of [[5, 1], [5, 5], [4, 4]]) {
    const p = piece("pink", 0)
    at(p, i, j)
    g.add(p)
  }
  const king = piece("gold", 1)
  king.scale.setScalar(1.35)
  at(king, 1, 2)
  const mover = piece("pink", 1)
  mover.scale.setScalar(1.35)
  g.add(king, mover)
  const who = k.person({ skin: "skinC", shirt: "gold" })
  who.position.set(-1.95, 0.14, 0)
  who.rotation.y = PI / 2
  const bot = k.robot("sky")
  bot.position.set(2.05, 0.14, 0)
  bot.rotation.y = -PI / 2
  g.add(who, bot)
  return {
    group: g,
    top: 3,
    tick(t, m, hot) {
      const p = wrap(t * (0.18 + hot * 0.12))
      const go = p < 0.35 ? 0 : p < 0.5 ? ease((p - 0.35) / 0.15) : p < 0.88 ? 1 : 1 - ease((p - 0.88) / 0.12)
      at(mover, 4 - go * (1 + m * 1.2), 2)
      mover.position.y += sin(go * PI) * 0.5
      king.rotation.z = -ease(max(0, m * 2 - 1)) * go * 1.45
      bot.armR.rotation.x = -1.1 - sin(go * PI) * 0.5
      bot.head.rotation.z = (1 - m) * sin(t * 1.3) * 0.12
      bot.scale.setScalar(1 + m * 0.35)
      who.armR.rotation.x = -1.7 + sin(t * 1.1) * 0.12
      who.head.rotation.z = sin(t * 0.7) * 0.12
      who.head.rotation.x = 0.15 + m * 0.3
    },
  }
}

export const BUILDERS = { paper, review, compute, xray, robot, camera, voice, partner }

/** Oversized desk objects that fill the edges of the floor. */
export const PROPS = {
  books(k) {
    const g = k.group()
    ;[["pink", 2.2], ["ink", 2.5], ["gold", 2], ["sky", 2.3], ["orange", 1.8]].forEach(([c, w], i) => {
      const b = k.group(k.box(w, 0.42, 1.6, c, 0, 0, 0, 0.05), k.box(w - 0.14, 0.28, 1.6, "white", 0.1, 0.07, 0.05, 0.02))
      b.position.y = i * 0.43
      b.rotation.y = [0.1, -0.15, 0.25, 0, -0.3][i]
      g.add(b)
    })
    return g
  },
  mug(k) {
    return k.group(k.cyl(0.95, 0.85, 1.6, "gold"), k.cyl(0.82, 0.82, 0.05, "orange", 0, 1.56, 0), k.ring(0.5, 0.13, "gold", 0.95, 0.9, 0))
  },
  plant(k) {
    const g = k.group(k.cyl(0.55, 0.4, 0.8, "pink"), k.cyl(0.07, 0.07, 1, "ink", 0, 0.7, 0))
    ;[[0, 2.3, 0, 0.75], [0.6, 1.8, 0.1, 0.5], [-0.5, 1.75, 0.3, 0.55]].forEach(([x, y, z, r]) => g.add(k.ball(r, "leaf", x, y, z)))
    return g
  },
  stairs(k) {
    const g = k.group()
    for (let i = 0; i < 6; i += 1) g.add(k.box(2.6, 0.4 * (i + 1), 0.62, i % 2 ? "white" : "ink", 0, 0, 1.5 - i * 0.62, 0.03))
    return g
  },
}
