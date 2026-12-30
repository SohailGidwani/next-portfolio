import {
  ACESFilmicToneMapping,
  Box3,
  BufferGeometry,
  Color,
  DirectionalLight,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { buildG2, type G2PartName } from "./g2Model"

/*
 * The G2 taken apart. Loaded with import() near the viewport, like the other
 * glasses scene, and lit the same way. One number, `open`, runs from 0
 * (assembled) to 1 (apart) on a spring, so pulling and letting go both carry
 * through and settle. It draws only while something is moving, then sleeps.
 */

const FOV = 22
const HOME = new Vector3(0, 0, -45)
const APART = new Vector3(16, -4, -78)
const START_AZ = 0.6
const START_EL = 0.18
// Opening also swings the camera round and up, so the arms and the touchpads
// at their far ends stay in the frame.
const SWING_AZ = 0.38
const SWING_EL = 0.24
const STEP_BACK = 0.72
// A little loose: it passes the mark once, then rests.
const STIFFNESS = 60
const DAMPING = 10.5

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
type Point = { x: number; y: number }

export function createExplodedScene(canvas: HTMLCanvasElement, accent: string) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.outputColorSpace = SRGBColorSpace

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = env
  const key = new DirectionalLight(0xffffff, 2.4)
  key.position.set(120, 160, 220)
  const rim = new DirectionalLight(new Color(accent), 1.4)
  rim.position.set(-200, 60, -200)
  const back = new DirectionalLight(0xffffff, 1.6)
  back.position.set(220, 40, -160)
  scene.add(key, rim, back)
  const camera = new PerspectiveCamera(FOV, 16 / 9, 1, 6000)
  camera.add(new PointLight(0xffffff, 0.45, 0, 0))
  scene.add(camera)

  const { group, parts } = buildG2()
  scene.add(group)

  // Each named piece gets its own material, so it can light up alone.
  const own: { name: G2PartName; material: MeshPhysicalMaterial; opacity: number }[] = []
  const claimed = new Set<Mesh>()
  // Innermost first: the touch tips sit inside the arms.
  for (const name of ["touch", "lens", "frame", "arm"] as const)
    for (const p of parts)
      if (p.name === name)
        p.object.traverse((o) => {
          if (!(o instanceof Mesh) || claimed.has(o)) return
          claimed.add(o)
          o.material = (o.material as MeshPhysicalMaterial).clone()
          own.push({ name, material: o.material, opacity: o.material.opacity })
        })

  // The lenses are nearly clear: once out of the rims, an outline holds them.
  const outline = new LineBasicMaterial({ color: accent, transparent: true, opacity: 0 })
  for (const p of parts)
    if (p.name === "lens" && p.object instanceof Mesh)
      p.object.add(new LineLoop(new BufferGeometry().setAttribute("position", p.object.geometry.attributes.position), outline))

  let open = 0
  let target = 0
  let speed = 0
  let az = START_AZ
  let el = START_EL
  let last = 0
  let w = 1
  let h = 1

  const pose = (k: number) => {
    for (const p of parts) p.object.position.copy(p.home).addScaledVector(p.apart, k)
    group.updateMatrixWorld(true)
  }

  // Where each piece starts and ends, for the guide lines and the numbers.
  // Taken from the pieces themselves, so nested ones come out right.
  const centre = (o: Mesh | (typeof parts)[number]["object"]) => new Box3().setFromObject(o).getCenter(new Vector3())
  pose(0)
  const from = parts.map((p) => centre(p.object))
  pose(1)
  const to = parts.map((p) => centre(p.object))
  pose(0)
  const label = (name: G2PartName) =>
    name === "frame" ? parts.findIndex((p) => p.name === "frame" && p.side === 0) : parts.findIndex((p) => p.name === name && p.side === 1)
  const labels = { lens: label("lens"), touch: label("touch"), arm: label("arm"), frame: label("frame") }

  const at = new Vector3()
  const project = (v: Vector3): Point => {
    at.copy(v).project(camera)
    return { x: ((at.x + 1) / 2) * w, y: ((1 - at.y) / 2) * h }
  }
  const between = new Vector3()

  return {
    resize(width: number, height: number) {
      w = Math.max(1, width)
      h = Math.max(1, height)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    },
    setAccent(color: string) {
      rim.color.set(color)
      outline.color.set(color)
      for (const o of own) if (o.material.emissiveIntensity) o.material.emissive.set(color)
    },
    /** Head for this much apart; `jump` skips the spring. */
    pull(to: number, jump = false) {
      target = clamp(to, 0, 1)
      if (jump) {
        open = target
        speed = 0
      }
    },
    turn(dx: number, dy: number) {
      az = clamp(az - dx * 0.008, -1.4, 1.8)
      el = clamp(el + dy * 0.005, -0.3, 0.8)
    },
    light(name: G2PartName | null, color: string) {
      for (const o of own) {
        const on = o.name === name
        o.material.emissive.set(on ? color : 0x000000)
        o.material.emissiveIntensity = on ? 0.55 : 0
        // The lenses are nearly clear, so a glow alone would not show.
        if (o.name === "lens") o.material.opacity = on ? 0.45 : o.opacity
      }
    },
    /** Advances the spring. Returns true while the pieces are still moving. */
    tick(now: number) {
      const dt = last && now - last < 100 ? Math.max(0.001, (now - last) / 1000) : 1 / 60
      last = now
      for (let i = 0; i < 2; i++) {
        speed += ((target - open) * STIFFNESS - speed * DAMPING) * (dt / 2)
        open += speed * (dt / 2)
      }
      if (Math.abs(target - open) < 0.0008 && Math.abs(speed) < 0.004) {
        open = target
        speed = 0
        last = 0
        return false
      }
      return true
    },
    render() {
      pose(open)
      // Same framing as the poster when assembled, so the two line up.
      const fit = Math.max(1, 16 / 9 / (w / h))
      const dist = 245 * fit * (1 + STEP_BACK * open)
      const a = az + SWING_AZ * open
      const e = el + SWING_EL * open
      outline.opacity = clamp(open * 0.8, 0, 0.8)
      const cx = HOME.x + (APART.x - HOME.x) * open
      const cz = HOME.z + (APART.z - HOME.z) * open
      const cy = APART.y * open
      camera.position.set(cx + dist * Math.sin(a) * Math.cos(e), cy + dist * Math.sin(e), cz + dist * Math.cos(a) * Math.cos(e))
      camera.lookAt(cx, cy, cz)
      camera.updateMatrixWorld()
      renderer.render(scene, camera)
    },
    openness: () => open,
    /** Home to current position of every piece, as an SVG path. */
    guides() {
      return parts
        .map((_, i) => {
          const a = project(from[i])
          const b = project(between.copy(from[i]).lerp(to[i], open))
          return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`
        })
        .join("")
    },
    pin(name: G2PartName): Point {
      const i = labels[name]
      return project(between.copy(from[i]).lerp(to[i], open))
    },
    dispose() {
      scene.traverse((o) => {
        if (!(o instanceof Mesh || o instanceof LineLoop)) return
        o.geometry.dispose()
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        mats.forEach((m) => m.dispose())
      })
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

export type ExplodedScene = ReturnType<typeof createExplodedScene>
