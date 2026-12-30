"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react"
import glassesDark from "@/public/images/footnote/glasses-dark.png"
import glassesLight from "@/public/images/footnote/glasses-light.png"
import type { ExplodedScene } from "./explodedScene"
import type { G2PartName } from "./g2Model"

// Hardware facts from Even Realities' developer docs: a micro-LED display per
// lens, touchpads on both temples, four microphones, no camera, no speaker.
const PARTS: { id: G2PartName; label: string; text: string }[] = [
  { id: "lens", label: "Lenses", text: "Each lens has its own display. Footnote's card shows up here, in front of whoever is talking." },
  { id: "touch", label: "Touchpads", text: "One at the end of each arm. Press saves a question, a swipe mutes a word, a hold ends the meeting." },
  { id: "arm", label: "Arms", text: "No thinking happens up here. Audio goes to your phone over Bluetooth, and cards come back the same way." },
  { id: "frame", label: "Frame", text: "The glasses carry four microphones and no camera or speaker, so they can hear the meeting but never film it." },
]

const accentNow = () => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#35b8d4"
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** The same G2 model as the figure above, pulled into its outside parts. */
export default function TakenApart() {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const guideRef = useRef<SVGPathElement>(null)
  const pinRefs = useRef<Partial<Record<G2PartName, HTMLSpanElement | null>>>({})
  const sceneRef = useRef<ExplodedScene | null>(null)
  const raf = useRef(0)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const partRef = useRef<G2PartName | null>(null)
  const pullRef = useRef(0)

  const [ready, setReady] = useState(false)
  const [inView, setInView] = useState(false)
  const [touched, setTouched] = useState(false)
  const [pull, setPull] = useState(0)
  const [part, setPart] = useState<G2PartName | null>(null)

  const requestFrame = useCallback(() => {
    if (raf.current) return
    raf.current = requestAnimationFrame(function frame(now) {
      raf.current = 0
      const scene = sceneRef.current
      if (!scene) return
      const moving = scene.tick(now)
      scene.render()
      const shown = String(Math.min(1, Math.max(0, (scene.openness() - 0.25) / 0.4)))
      if (guideRef.current) {
        guideRef.current.setAttribute("d", scene.guides())
        guideRef.current.style.opacity = shown
      }
      for (const { id } of PARTS) {
        const pin = pinRefs.current[id]
        if (!pin) continue
        const p = scene.pin(id)
        pin.style.transform = `translate(${p.x}px, ${p.y}px)`
        pin.style.opacity = shown
      }
      if (moving) raf.current = requestAnimationFrame(frame)
    })
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return
    let cancelled = false
    let resize: ResizeObserver | undefined
    let theme: MutationObserver | undefined
    const load = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        load.disconnect()
        import("./explodedScene")
          .then(({ createExplodedScene }) => {
            if (cancelled) return
            const scene = createExplodedScene(canvas, accentNow())
            sceneRef.current = scene
            scene.pull(pullRef.current, true)
            scene.light(partRef.current, accentNow())
            const box = stage.getBoundingClientRect()
            scene.resize(box.width, box.height)
            resize = new ResizeObserver(([e]) => {
              scene.resize(e.contentRect.width, e.contentRect.height)
              requestFrame()
            })
            resize.observe(stage)
            theme = new MutationObserver(() => {
              scene.setAccent(accentNow())
              requestFrame()
            })
            theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
            requestFrame()
            setReady(true)
          })
          .catch(() => {
            // No WebGL: the poster stays, and the part buttons still explain.
          })
      },
      { rootMargin: "300px 0px" },
    )
    load.observe(stage)
    const seen = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.6), { threshold: [0, 0.6] })
    seen.observe(stage)
    return () => {
      cancelled = true
      load.disconnect()
      seen.disconnect()
      resize?.disconnect()
      theme?.disconnect()
      cancelAnimationFrame(raf.current)
      raf.current = 0
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [requestFrame])

  const pullTo = useCallback(
    (v: number) => {
      pullRef.current = v
      setPull(v)
      sceneRef.current?.pull(v, still())
      requestFrame()
    },
    [requestFrame],
  )

  // Comes apart once, the first time it is properly on screen.
  useEffect(() => {
    if (!ready || !inView || touched) return
    const t = window.setTimeout(() => {
      setTouched(true)
      pullTo(1)
    }, 450)
    return () => window.clearTimeout(t)
  }, [ready, inView, touched, pullTo])

  const pick = (id: G2PartName) => {
    const next = part === id ? null : id
    setTouched(true)
    setPart(next)
    partRef.current = next
    sceneRef.current?.light(next, accentNow())
    if (next && pullRef.current < 0.6) pullTo(1)
    requestFrame()
  }

  const onMove = (e: PointerEvent) => {
    if (!drag.current) return
    sceneRef.current?.turn(e.clientX - drag.current.x, e.clientY - drag.current.y)
    drag.current = { x: e.clientX, y: e.clientY }
    requestFrame()
  }

  const chosen = PARTS.find((p) => p.id === part)

  return (
    <figure className="rounded border border-border bg-card/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Taken apart</p>
        <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">Illustrative, outside parts only</p>
      </div>

      <div
        ref={stageRef}
        role="img"
        aria-label="Exploded view of the Even G2 glasses: the lenses pulled forward, the frame split at the bridge, and the arms and their touchpads drawn back."
        onPointerDown={(e) => {
          if (!ready) return
          drag.current = { x: e.clientX, y: e.clientY }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={onMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        className={`relative mt-4 aspect-[4/3] touch-pan-y select-none overflow-hidden rounded border border-border bg-background sm:aspect-video ${ready ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        <div aria-hidden className={`absolute inset-0 transition-opacity duration-300 ${ready ? "opacity-0" : "opacity-100"}`}>
          <Image src={glassesLight} alt="" fill draggable={false} sizes="(max-width: 768px) 100vw, 728px" className="object-contain dark:hidden" />
          <Image src={glassesDark} alt="" fill draggable={false} sizes="(max-width: 768px) 100vw, 728px" className="hidden object-contain dark:block" />
        </div>
        <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
          <path ref={guideRef} fill="none" stroke="var(--muted)" strokeWidth={1} strokeDasharray="2 4" style={{ opacity: 0 }} />
        </svg>
        {PARTS.map((p, i) => (
          <span
            key={p.id}
            ref={(el) => {
              pinRefs.current[p.id] = el
            }}
            aria-hidden
            style={{ opacity: 0 }}
            className="pointer-events-none absolute left-0 top-0"
          >
            <span
              className={`-ml-2.5 -mt-2.5 grid h-5 w-5 place-items-center rounded-[4px] border font-mono text-[11px] transition-[background-color,color,transform] duration-300 [transition-timing-function:var(--ease-spring)] ${
                part === p.id ? "scale-125 border-accent bg-accent text-on-accent" : "border-border bg-background text-foreground"
              }`}
            >
              {i + 1}
            </span>
          </span>
        ))}
      </div>

      <label className="mt-4 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
        <span className="shrink-0">Pull apart</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(pull * 100)}
          onChange={(e) => {
            setTouched(true)
            pullTo(Number(e.target.value) / 100)
          }}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-[var(--accent)] sm:h-8"
        />
      </label>

      <div role="group" aria-label="Parts" className="mt-2 flex flex-wrap gap-2">
        {PARTS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={part === p.id}
            onClick={() => pick(p.id)}
            className={`flex h-11 items-center gap-2 rounded border px-3 font-mono text-xs uppercase tracking-[0.12em] text-foreground transition-[background-color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] ${
              part === p.id ? "border-accent/60 bg-accent/10" : "border-border [@media(hover:hover)]:hover:border-foreground/30"
            }`}
          >
            <span className="text-accent">{i + 1}</span>
            {p.label}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="mt-4 min-h-[3lh] border-t border-border pt-4 text-sm leading-relaxed text-foreground sm:min-h-[2lh]">
        {chosen ? chosen.text : "Pick a part to see what Footnote uses it for, or drag the glasses to turn them."}
      </p>
    </figure>
  )
}
