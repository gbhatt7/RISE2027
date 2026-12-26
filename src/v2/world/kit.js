import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

/**
 * The dividing line, in drawing-buffer pixels: x at the bottom edge, x at the top edge, height.
 * One object shared by every material, so moving the line is a single update.
 */
export const line = { value: new THREE.Vector3(1e6, 1e6, 1) }

const NIGHT_AT = `
uniform vec3 uLine;
float nightAt() {
  return smoothstep(-0.8, 0.8, gl_FragCoord.x - mix(uLine.x, uLine.y, gl_FragCoord.y / uLine.z));
}
`

/** Day colours left of the line, night colours right of it, in one draw. */
function splitByLine(material, night, glow) {
  const uNight = { value: new THREE.Color(night) }
  const uGlow = { value: glow }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uLine: line, uNight, uGlow })
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 uNight;\nuniform float uGlow;\n${NIGHT_AT}`)
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat night = nightAt();\ndiffuseColor.rgb = mix(diffuseColor.rgb, uNight, night);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uNight * uGlow * night;")
      .replace(
        "#include <lights_fragment_end>",
        "#include <lights_fragment_end>\nreflectedLight.directDiffuse *= mix(vec3(1.0), vec3(0.4, 0.36, 0.6), night);\nreflectedLight.indirectDiffuse *= mix(1.0, 0.7, night);",
      )
  }
  return material
}

/** Floor shadows are deeper on the dark side. */
export function splitShadow(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLine = line
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${NIGHT_AT}`)
      .replace("opacity * (", "mix(0.17, 0.45, nightAt()) * (")
  }
  return material
}

/** For things that only exist on the dark side. */
export function nightOnly(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLine = line
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${NIGHT_AT}`)
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.a *= nightAt();")
  }
  return material
}

/** Every colour has a day (ally) and a night (adversary) value. The third entry is night glow. */
const PALETTE = {
  ink: ["#241c30", "#0f0922"],
  white: ["#fbfafc", "#6a5a9e"],
  grey: ["#d6d1e0", "#47397a"],
  gold: ["#ffc021", "#7c4fd0"],
  orange: ["#f5871f", "#4e3192"],
  pink: ["#f2508f", "#ff3463", 0.45],
  sky: ["#a4dbf5", "#3b2d74"],
  violet: ["#7047a3", "#2f2064"],
  leaf: ["#4fb286", "#2d3a70"],
  glow: ["#57cdf5", "#ff3b5c", 1],
  screen: ["#e8f7fe", "#ff6d86", 0.7],
  skinA: ["#a9704a", "#6d4668"],
  skinB: ["#7d4e33", "#523352"],
  skinC: ["#c98f66", "#835779"],
}

const geometries = new Map()
function shared(key, make) {
  if (!geometries.has(key)) geometries.set(key, make())
  return geometries.get(key)
}

/** One kit per station: its own materials, shared geometry. */
export function createKit() {
  const materials = {}

  const mat = (name) => {
    if (materials[name]) return materials[name]
    const [day, night, glow = 0] = PALETTE[name]
    materials[name] = splitByLine(new THREE.MeshStandardMaterial({ color: day, roughness: 0.82, metalness: 0 }), night, glow)
    return materials[name]
  }

  const mesh = (geometry, color, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, mat(color))
    m.position.set(x, y, z)
    m.castShadow = true
    m.receiveShadow = true
    return m
  }

  const kit = {
    mat,
    /** Boxes, cylinders and cones are placed by the centre of their base. */
    box(w, h, d, color, x = 0, y = 0, z = 0, r = 0.07) {
      const radius = Math.min(r, w / 2.01, h / 2.01, d / 2.01)
      const g = shared(`b${w},${h},${d},${radius}`, () => new RoundedBoxGeometry(w, h, d, 2, radius))
      return mesh(g, color, x, y + h / 2, z)
    },
    cyl(r1, r2, h, color, x = 0, y = 0, z = 0, seg = 28) {
      const g = shared(`c${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg))
      return mesh(g, color, x, y + h / 2, z)
    },
    ball(r, color, x = 0, y = 0, z = 0) {
      return mesh(shared(`s${r}`, () => new THREE.SphereGeometry(r, 26, 18)), color, x, y, z)
    },
    pill(r, len, color, x = 0, y = 0, z = 0) {
      return mesh(shared(`p${r},${len}`, () => new THREE.CapsuleGeometry(r, len, 6, 16)), color, x, y, z)
    },
    ring(r, tube, color, x = 0, y = 0, z = 0) {
      return mesh(shared(`t${r},${tube}`, () => new THREE.TorusGeometry(r, tube, 14, 44)), color, x, y, z)
    },
    group(...children) {
      const g = new THREE.Group()
      if (children.length) g.add(...children)
      return g
    },

    /** A scholar, about 1.75 units tall, facing +z. Limbs are exposed for animation. */
    person({ skin = "skinA", shirt = "gold", trousers = "ink", hair = "ink", bun = false, bag = null } = {}) {
      const p = kit.group()
      const leg = (x) => {
        const pivot = kit.group(kit.pill(0.11, 0.42, trousers, 0, -0.32, 0), kit.box(0.2, 0.12, 0.32, "white", 0, -0.7, 0.06))
        pivot.position.set(x, 0.7, 0)
        return pivot
      }
      const arm = (x) => {
        const pivot = kit.group(kit.pill(0.085, 0.38, shirt, 0, -0.24, 0), kit.ball(0.095, skin, 0, -0.52, 0))
        pivot.position.set(x, 1.24, 0)
        pivot.rotation.z = Math.sign(x) * 0.16
        return pivot
      }
      p.legL = leg(-0.14)
      p.legR = leg(0.14)
      p.armL = arm(-0.33)
      p.armR = arm(0.33)
      const body = kit.pill(0.27, 0.36, shirt, 0, 1.02, 0)
      body.scale.z = 0.82
      const cap = kit.ball(0.275, hair, 0, 0.05, -0.05)
      cap.scale.set(1.04, 0.92, 1)
      p.head = kit.group(kit.ball(0.25, skin, 0, 0, 0.03), cap)
      p.head.position.set(0, 1.64, 0)
      if (bun) p.head.add(kit.ball(0.13, hair, 0, 0.26, -0.18))
      p.add(p.legL, p.legR, p.armL, p.armR, body, p.head)
      if (bag) p.add(kit.box(0.44, 0.52, 0.24, bag, 0, 0.82, -0.33, 0.1))
      return p
    },

    /** A round-shouldered lab robot on a single wheel base, facing +z. */
    robot(color = "white") {
      const r = kit.group()
      r.head = kit.group(kit.box(0.86, 0.6, 0.62, color, 0, 0, 0, 0.2), kit.box(0.66, 0.32, 0.06, "ink", 0, 0.14, 0.3, 0.03))
      r.head.add(kit.ball(0.075, "glow", -0.16, 0.3, 0.34), kit.ball(0.075, "glow", 0.16, 0.3, 0.34), kit.cyl(0.025, 0.025, 0.24, "ink", 0, 0.6, 0), kit.ball(0.08, "pink", 0, 0.88, 0))
      r.head.position.y = 1.36
      const arm = (x) => {
        const pivot = kit.group(kit.pill(0.09, 0.44, "grey", 0, -0.27, 0), kit.ball(0.13, "ink", 0, -0.58, 0))
        pivot.position.set(x, 1.14, 0)
        return pivot
      }
      r.armL = arm(-0.54)
      r.armR = arm(0.54)
      r.add(kit.cyl(0.42, 0.5, 0.2, "ink"), kit.cyl(0.16, 0.16, 0.2, "grey", 0, 0.2), kit.box(0.86, 0.92, 0.6, color, 0, 0.38, 0, 0.24), kit.box(0.34, 0.2, 0.05, "gold", 0, 0.86, 0.29, 0.02), r.head, r.armL, r.armR)
      return r
    },

    dispose() {
      Object.values(materials).forEach((m) => m.dispose())
    },
  }
  return kit
}

export function disposeGeometries() {
  geometries.forEach((g) => g.dispose())
  geometries.clear()
}
