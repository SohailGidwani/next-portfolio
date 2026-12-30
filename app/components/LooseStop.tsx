"use client"

import { useEffect, useRef } from "react"

/*
 * The full stop at the end of the name is loose. Everything in the hero is
 * solid to it: the true outlines of the letters, the badge, the lines of
 * text, the buttons and the rule above the figures. On the first visit it
 * hops off, tumbles over the name and jumps back to finish it; after that it
 * can be picked up and thrown. Letters give a little when they are struck.
 *
 * It is never on a loop. It plays, comes to rest, goes home, and sleeps. A
 * scroll sends it home at once, because the name is about to fly into the
 * navbar and needs its full stop (see HeroName). Reduced motion turns all of
 * this off and the square is simply punctuation.
 */

const GRAVITY = 2600 // px/s²
const BOUNCE = 0.52
const GRIP = 0.86 // speed kept along a surface at each touch
const STEP = 1 / 240
const REST_MS = 700
const LONGEST_MS = 7000
const SEEN = "loose-stop-seen"
const RIM = Array.from({ length: 20 }, (_, i) => [Math.cos((i / 20) * Math.PI * 2), Math.sin((i / 20) * Math.PI * 2)])

type Mode = "home" | "free" | "held" | "return"
type Solid = { map: Uint8Array; w: number; h: number; k: number }
type Give = { el: HTMLElement; x: number; y: number; vx: number; vy: number }

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Rasterise everything solid in the hero: 1 for page furniture, 2 + n for letter n. */
function survey(hero: HTMLElement, letters: HTMLElement[]): Solid | null {
  const box = hero.getBoundingClientRect()
  const k = box.width < 700 ? 1 : 0.5
  const w = Math.ceil(box.width * k)
  const h = Math.ceil(box.height * k)
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  const map = new Uint8Array(w * h)
  const stamp = (id: number, x0: number, y0: number, x1: number, y1: number) => {
    const X = clamp(Math.floor(x0), 0, w - 1)
    const Y = clamp(Math.floor(y0), 0, h - 1)
    const W = clamp(Math.ceil(x1), X + 1, w) - X
    const H = clamp(Math.ceil(y1), Y + 1, h) - Y
    const px = ctx.getImageData(X, Y, W, H).data
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 110) map[(Y + y) * w + X + x] = id
    ctx.clearRect(X, Y, W, H)
  }
  const block = (r: DOMRect, inset = 0) => {
    if (r.width < 2) return
    const x = (r.left - box.left) * k
    const y = (r.top - box.top + r.height * inset) * k
    const H = Math.max(2, r.height * (1 - inset * 2) * k)
    for (let j = Math.max(0, Math.round(y)); j < Math.min(h, Math.round(y + H)); j++)
      map.fill(1, j * w + clamp(Math.round(x), 0, w), j * w + clamp(Math.round(x + r.width * k), 0, w))
  }

  hero.querySelectorAll<HTMLElement>("[data-solid]").forEach((el) => {
    if (el.dataset.solid === "text") {
      const range = document.createRange()
      range.selectNodeContents(el)
      for (const line of Array.from(range.getClientRects())) block(line, 0.22)
    } else if (el.dataset.solid === "rule") {
      const r = el.getBoundingClientRect()
      block(new DOMRect(r.left, r.top, r.width, 2))
    } else block(el.getBoundingClientRect())
  })

  const css = getComputedStyle(letters[0])
  ctx.font = `${css.fontWeight} ${parseFloat(css.fontSize) * k}px ${css.fontFamily}`
  letters.forEach((el, i) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    const r = range.getBoundingClientRect()
    const ch = el.textContent ?? ""
    const m = ctx.measureText(ch)
    const x = (r.left - box.left) * k
    const y = (r.top - box.top) * k + m.fontBoundingBoxAscent
    ctx.fillText(ch, x, y)
    stamp(2 + i, x - 4, y - m.actualBoundingBoxAscent - 2, x + m.width + 4, y + m.actualBoundingBoxDescent + 2)
  })
  return { map, w, h, k }
}

export default function LooseStop() {
  const layerRef = useRef<HTMLDivElement>(null)
  const stopRef = useRef<HTMLSpanElement>(null)
  const gripRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    const stop = stopRef.current
    const grip = gripRef.current
    const hero = layer?.closest("section")
    const seat = hero?.querySelector<HTMLElement>("[data-square]")
    if (!layer || !stop || !grip || !hero || !seat) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const root = document.documentElement
    const letters = Array.from(hero.querySelectorAll<HTMLElement>("[data-ch]"))

    let mode: Mode = "home"
    let solid: Solid | null = null
    let size = 20
    let home = { x: 0, y: 0 }
    let x = 0
    let y = 0
    let vx = 0
    let vy = 0
    let angle = 0
    let spin = 0
    let raf = 0
    let last = 0
    let spare = 0
    let freeSince = 0
    let calmSince = 0
    let trip = { x: 0, y: 0, a: 0, t0: 0, ms: 1, lift: 0 }
    let intro = 0
    // The opening run: over the top of the name, then skipping along the first
    // line from its last letter to its first, like a hand across keys, then
    // one leap from there back over the name to close it.
    let run: { rising: boolean; top: number; end: number; speed: number; hop: number; leap: number } | null = null
    let floor = 0
    const gives: Give[] = letters.map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0 }))

    const locate = () => {
      const box = hero.getBoundingClientRect()
      const r = seat.getBoundingClientRect()
      size = r.width
      home = { x: r.left - box.left + size / 2, y: r.top - box.top + size / 2 }
      stop.style.width = stop.style.height = `${size}px`
      stop.style.borderRadius = getComputedStyle(seat).borderRadius
      const reach = Math.max(44, size * 1.7)
      grip.style.width = grip.style.height = `${reach}px`
      grip.style.transform = `translate(${home.x - reach / 2}px, ${home.y - reach / 2}px)`
    }
    const loosen = () => {
      if (mode !== "home") return
      locate()
      solid = survey(hero, letters)
      x = home.x
      y = home.y
      angle = spin = 0
      root.setAttribute("data-stop-loose", "")
      stop.style.visibility = "visible"
      // The hero can be taller than the screen; it should not fall out of sight.
      floor = Math.min(hero.clientHeight, window.innerHeight - hero.getBoundingClientRect().top)
    }
    const settle = () => {
      mode = "home"
      solid = null
      root.removeAttribute("data-stop-loose")
      stop.style.visibility = "hidden"
    }
    const goHome = (ms: number, lift: number) => {
      if (mode === "home" || mode === "return") return
      mode = "return"
      run = null
      // Tumbles the short way round, landing square.
      trip = { x, y, a: angle, t0: performance.now(), ms, lift }
      wake()
    }

    const at = (px: number, py: number) => {
      if (!solid) return 0
      const i = Math.round(px * solid.k)
      const j = Math.round(py * solid.k)
      return i < 0 || j < 0 || i >= solid.w || j >= solid.h ? 0 : solid.map[j * solid.w + i]
    }
    const strike = (id: number, ix: number, iy: number) => {
      const g = gives[id - 2]
      if (!g) return
      g.vx = clamp(g.vx + ix * 0.6, -420, 420)
      g.vy = clamp(g.vy + iy * 0.6, -420, 420)
    }

    /** One small step of a ball the size of the square, against the map. */
    const advance = (dt: number) => {
      vy += GRAVITY * dt
      x += vx * dt
      y += vy * dt
      const r = size / 2
      const W = hero.clientWidth
      if (x < r || x > W - r) {
        x = clamp(x, r, W - r)
        vx *= -BOUNCE
      }
      if (y > floor - r) {
        y = floor - r
        vy = -Math.abs(vy) * BOUNCE
        vx *= GRIP
      }
      if (run) {
        if (x < run.end - size * 6) goHome(950, run.leap)
        else {
          if (!run.rising) vx += (-run.speed - vx) * Math.min(1, 6 * dt)
          // It leaves past its neighbours; they turn solid once it is above.
          if (run.rising) {
            if (vy > 0 && y < run.top) run.rising = false
            return void (angle += spin * dt)
          }
        }
      }
      let hit = false
      for (let push = 0; push < 8; push++) {
        let nx = 0
        let ny = 0
        let id = 0
        for (const [cx, cy] of RIM) {
          const found = at(x + cx * r, y + cy * r)
          // Only the letters count during the opening run.
          if (!found || (run && found === 1)) continue
          nx -= cx
          ny -= cy
          id = Math.max(id, found)
        }
        const n = Math.hypot(nx, ny)
        if (n < 0.01) break
        nx /= n
        ny /= n
        x += nx * 0.8
        y += ny * 0.8
        const into = vx * nx + vy * ny
        if (into < 0 && !hit) {
          hit = true
          if (into < -90 && id >= 2) strike(id, -nx * -into, -ny * -into)
          // Slow touches do not bounce, or it would chatter on a flat top.
          const b = into < -70 ? BOUNCE : 0
          const along = vx * -ny + vy * nx
          const kept = along * (into < -70 ? GRIP : 1 - 1.6 * dt)
          vx = -ny * kept - nx * into * b
          vy = nx * kept - ny * into * b
          spin += (kept / r - spin) * (into < -70 ? 0.6 : 0.2)
          if (run && ny < -0.4) {
            if (x < run.end) return goHome(950, run.leap)
            vy = -run.hop
          }
        }
      }
      angle += spin * dt
      // Resting on a face, not a corner.
      if (hit && Math.hypot(vx, vy) < 60) {
        const flat = Math.round(angle / (Math.PI / 2)) * (Math.PI / 2)
        angle += (flat - angle) * Math.min(1, 14 * dt)
        spin *= 1 - Math.min(1, 10 * dt)
      }
    }

    const frame = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.034, (now - last) / 1000) : 1 / 60
      last = now
      let busy = mode === "held"

      if (mode === "free") {
        busy = true
        spare += dt
        while (spare >= STEP && mode === "free") {
          advance(STEP)
          spare -= STEP
        }
        if (Math.hypot(vx, vy) > 45) calmSince = now
        if (now - calmSince > REST_MS || now - freeSince > LONGEST_MS) goHome(620, Math.max(70, size * 3.2))
      } else if (mode === "return") {
        busy = true
        const p = clamp((now - trip.t0) / trip.ms, 0, 1)
        const e = p * p * (3 - 2 * p)
        x = trip.x + (home.x - trip.x) * e
        y = trip.y + (home.y - trip.y) * e - trip.lift * 4 * p * (1 - p)
        const flat = Math.round(trip.a / (Math.PI / 2)) * (Math.PI / 2) + (trip.lift ? (Math.sign(home.x - trip.x) || 1) * Math.PI : 0)
        angle = trip.a + (flat - trip.a) * e
        if (p >= 1) {
          settle()
          // The last letter feels it land.
          if (trip.lift) strike(gives.length + 1, -220, 120)
        }
      }

      // Letters on springs, back to where they are set.
      let moving = false
      for (const g of gives) {
        if (!g.x && !g.y && !g.vx && !g.vy) continue
        for (let i = 0; i < 4; i++) {
          const s = dt / 4
          g.vx += (-520 * g.x - 17 * g.vx) * s
          g.vy += (-520 * g.y - 17 * g.vy) * s
          g.x += g.vx * s
          g.y += g.vy * s
        }
        if (Math.hypot(g.x, g.y) < 0.08 && Math.hypot(g.vx, g.vy) < 4) g.x = g.y = g.vx = g.vy = 0
        else moving = true
        // Inline letters cannot be transformed (it would cost the kerning),
        // but they can be offset.
        g.el.style.position = g.x || g.y ? "relative" : ""
        g.el.style.left = g.x ? `${g.x.toFixed(2)}px` : ""
        g.el.style.top = g.y ? `${g.y.toFixed(2)}px` : ""
      }
      if (moving || busy) window.dispatchEvent(new Event("hero:nudge"))

      if (mode !== "home") stop.style.transform = `translate(${(x - size / 2).toFixed(2)}px, ${(y - size / 2).toFixed(2)}px) rotate(${angle.toFixed(3)}rad)`
      if (busy || moving) raf = requestAnimationFrame(frame)
      else last = 0
    }
    const wake = () => {
      if (!raf) {
        last = 0
        raf = requestAnimationFrame(frame)
      }
    }
    const release = (sx: number, sy: number) => {
      mode = "free"
      vx = clamp(sx, -2600, 2600)
      vy = clamp(sy, -2600, 2600)
      spin = vx / Math.max(12, size)
      spare = 0
      freeSince = calmSince = performance.now()
      wake()
    }

    // Picking it up and throwing it.
    let grab = { dx: 0, dy: 0 }
    let trail: { x: number; y: number; t: number }[] = []
    const local = (e: PointerEvent) => {
      const box = hero.getBoundingClientRect()
      return { x: e.clientX - box.left, y: e.clientY - box.top }
    }
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (mode !== "home" && mode !== "free")) return
      window.clearTimeout(intro)
      e.preventDefault()
      loosen()
      const p = local(e)
      grab = { dx: clamp(x - p.x, -size / 2, size / 2), dy: clamp(y - p.y, -size / 2, size / 2) }
      trail = [{ ...p, t: e.timeStamp }]
      mode = "held"
      run = null
      spin = 0
      grip.setPointerCapture(e.pointerId)
      grip.style.cursor = "grabbing"
      wake()
    }
    const onMove = (e: PointerEvent) => {
      if (mode !== "held") return
      const p = local(e)
      const before = { x, y }
      x = p.x + grab.dx
      y = p.y + grab.dy
      // Dragged through a letter, it shoulders the letter aside.
      const id = at(x, y)
      if (id >= 2) strike(id, clamp((x - before.x) * 26, -500, 500), clamp((y - before.y) * 26, -500, 500))
      trail.push({ ...p, t: e.timeStamp })
      while (trail.length > 2 && e.timeStamp - trail[0].t > 90) trail.shift()
    }
    const onUp = (e: PointerEvent) => {
      if (mode !== "held") return
      grip.style.cursor = ""
      const a = trail[0]
      const b = trail[trail.length - 1]
      const s = (b.t - a.t) / 1000
      const stale = e.timeStamp - b.t > 80
      const far = Math.hypot(x - home.x, y - home.y) > size * 0.8
      // A plain click flicks it upward instead of dropping it.
      if (!far) release((Math.random() < 0.5 ? -1 : -0.6) * 520, -1050)
      else release(stale || s <= 0 ? 0 : (b.x - a.x) / s, stale || s <= 0 ? 0 : (b.y - a.y) / s)
    }
    // Under a mouse it gives a small hop, so it reads as something to pick up.
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || mode !== "home" || window.scrollY > 4) return
      loosen()
      goHomeHop()
    }
    const goHomeHop = () => {
      mode = "free"
      x = home.x
      y = home.y
      goHome(300, size * 0.7)
      trip.a = -Math.PI
    }

    const onScroll = () => {
      window.clearTimeout(intro)
      if (window.scrollY > 4) {
        if (mode === "return") trip.ms = Math.min(trip.ms, performance.now() - trip.t0 + 90)
        else goHome(160, 0)
      }
    }

    let cancelled = false
    document.fonts.ready.then(() => {
      if (cancelled) return
      locate()
      let seen = false
      try {
        seen = Boolean(sessionStorage.getItem(SEEN))
      } catch {
        /* storage blocked: it just plays again */
      }
      if (seen || window.scrollY > 4) return
      intro = window.setTimeout(() => {
        if (document.hidden || mode !== "home") return
        try {
          sessionStorage.setItem(SEEN, "1")
        } catch {
          /* fine */
        }
        loosen()
        const box = hero.getBoundingClientRect()
        const first = letters[0].getBoundingClientRect()
        const em = parseFloat(getComputedStyle(seat).fontSize)
        const last = letters.filter((el) => Math.abs(el.getBoundingClientRect().top - first.top) < em * 0.3).pop()!.getBoundingClientRect()
        // The type's box is a little taller than the letters in it.
        const top = first.top - box.top + first.height * 0.2
        const rise = Math.sqrt(2 * GRAVITY * (home.y - top + em * 0.5))
        const fall = Math.sqrt((2 * em * 0.5) / GRAVITY)
        release(-(home.x - (last.right - box.left - em * 0.12)) / (rise / GRAVITY + fall), -rise)
        run = { rising: true, top: top - size / 2, end: first.right - box.left, speed: em * 1.9, hop: Math.sqrt(2 * GRAVITY * em * 0.36), leap: em * 1.55 }
      }, 900)
    })

    const fit = new ResizeObserver(() => {
      if (mode !== "home" && mode !== "held") settle()
      locate()
    })
    fit.observe(hero)
    grip.addEventListener("pointerdown", onDown)
    grip.addEventListener("pointermove", onMove)
    grip.addEventListener("pointerup", onUp)
    grip.addEventListener("pointercancel", onUp)
    grip.addEventListener("pointerenter", onEnter)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelled = true
      window.clearTimeout(intro)
      cancelAnimationFrame(raf)
      fit.disconnect()
      grip.removeEventListener("pointerdown", onDown)
      grip.removeEventListener("pointermove", onMove)
      grip.removeEventListener("pointerup", onUp)
      grip.removeEventListener("pointercancel", onUp)
      grip.removeEventListener("pointerenter", onEnter)
      window.removeEventListener("scroll", onScroll)
      root.removeAttribute("data-stop-loose")
      for (const g of gives) g.el.style.position = g.el.style.left = g.el.style.top = ""
    }
  }, [])

  return (
    <div ref={layerRef} aria-hidden className="pointer-events-none absolute inset-0 z-[2] overflow-hidden print:hidden">
      <span ref={stopRef} className="invisible absolute left-0 top-0 bg-accent will-change-transform" />
      <span ref={gripRef} className="pointer-events-auto absolute left-0 top-0 cursor-grab touch-none select-none motion-reduce:hidden" />
    </div>
  )
}
