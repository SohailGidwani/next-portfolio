"use client"

import { useEffect, useRef, useState } from "react"
import { useHydrationSafeReducedMotion } from "@/app/hooks/useHydrationSafeReducedMotion"
import { useSettledInView } from "@/app/hooks/useSettledInView"
import { FlowEdge } from "@/app/research/components/flow"

// How a JEPA learns, built up one step at a time. Only facts the ISBI 2027
// manuscript states: 16-voxel patches, a target encoder that is an
// exponential moving average of the context encoder, prediction in
// embedding space with an L1 loss, and, for the variational version, prior
// and posterior heads over a 256-dimensional latent with a KL term.

const STEPS = [
  {
    tab: "Hide",
    head: "A block of the scan is hidden.",
    live: "The scan is cut into 16-voxel cubes, drawn here as squares on one slice. A block of them is hidden from the model. The rest is the context.",
  },
  {
    tab: "Encode",
    head: "Two encoders turn patches into embeddings.",
    live: "The context encoder sees only the visible patches. The target encoder, a slow-moving average of it, reads the hidden block. Each patch becomes a list of 768 numbers.",
  },
  {
    tab: "Predict",
    head: "A predictor guesses the hidden block's embeddings.",
    live: "From the context embeddings alone, the predictor guesses what the target encoder made of the hidden block.",
  },
  {
    tab: "Compare",
    head: "The loss compares embeddings, not pixels.",
    live: "The standard Neuro-JEPA scores the guess with an L1 loss against the target embeddings. Nothing is redrawn voxel by voxel, so the model can skip detail that doesn't matter.",
  },
  {
    tab: "Variational",
    head: "The variational version adds a KL term against collapse.",
    live: "Making every embedding look alike would also shrink the loss. A variational JEPA adds prior and posterior heads over a 256-number latent, and a KL term that keeps it from collapsing.",
  },
] as const
const LAST = STEPS.length

// The slice, as patches: the same outline as the research card's drawing.
const COLS = 12
const ROWS = 14
const SIZE = 10
const GAP = 2
const FISSURE = 4
const TARGET = { c0: 7, c1: 10, r0: 3, r1: 5 }
const px = (c: number) => c * (SIZE + GAP) + (c >= COLS / 2 ? FISSURE : 0)
const py = (r: number) => r * (SIZE + GAP)
const PATCHES = (() => {
  const out: { c: number; r: number; hidden: boolean }[] = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const nx = (c + 0.5 - COLS / 2) / (COLS / 2)
      const ny = (r + 0.5 - ROWS / 2) / (ROWS / 2)
      const inside = nx * nx * (1 + 0.2 * -ny) + ny * ny <= 1.04
      const notch = (r === 0 || r === ROWS - 1) && (c === COLS / 2 - 1 || c === COLS / 2)
      if (!inside || notch) continue
      out.push({ c, r, hidden: c >= TARGET.c0 && c <= TARGET.c1 && r >= TARGET.r0 && r <= TARGET.r1 })
    }
  }
  return out
})()
const HOLE = {
  x: px(TARGET.c0) - 2,
  y: py(TARGET.r0) - 2,
  w: px(TARGET.c1) + SIZE - px(TARGET.c0) + 4,
  h: py(TARGET.r1) + SIZE - py(TARGET.r0) + 4,
}

const fade = (on: boolean, animate: boolean, delay = 0) => ({
  opacity: on ? 1 : 0,
  transition: animate ? `opacity 320ms ease ${delay}ms` : "none",
})

function Slice({ x, y, step, animate }: { x: number; y: number; step: number; animate: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {PATCHES.map((p) => (
        <rect
          key={`${p.c}-${p.r}`}
          x={px(p.c)}
          y={py(p.r)}
          width={SIZE}
          height={SIZE}
          rx={1.5}
          style={{ fill: "var(--muted)", opacity: p.hidden ? 0.08 : 0.4 }}
        />
      ))}
      <rect
        x={HOLE.x}
        y={HOLE.y}
        width={HOLE.w}
        height={HOLE.h}
        rx={2.5}
        fill="none"
        strokeWidth={step === 1 ? 1.75 : 1.25}
        strokeDasharray="3 2.5"
        style={{ stroke: "var(--accent)", ...fade(true, animate) }}
      />
    </g>
  )
}

function Box({
  x,
  y,
  w,
  h,
  title,
  lines,
  shown,
  active,
  animate,
  size = 13,
}: {
  x: number
  y: number
  w: number
  h: number
  title: string
  lines: string[]
  shown: boolean
  active: boolean
  animate: boolean
  size?: number
}) {
  const cx = x + w / 2
  return (
    <g style={fade(shown, animate, 120)}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={4}
        strokeWidth={active ? 1.75 : 1}
        style={{
          fill: active ? "color-mix(in oklab, var(--accent) 10%, var(--bg))" : "var(--card)",
          stroke: active ? "var(--accent)" : "var(--border)",
          transition: animate ? "stroke 240ms ease, fill 240ms ease" : "none",
        }}
      />
      <text x={cx} y={y + 22} textAnchor="middle" className="font-mono" style={{ fontSize: size, fontWeight: 600, fill: "var(--fg)" }}>
        {title}
      </text>
      {lines.map((line, i) => (
        <text key={line} x={cx} y={y + 40 + i * 15} textAnchor="middle" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
          {line}
        </text>
      ))}
    </g>
  )
}

/** A row of embeddings, one square per patch. */
function Tokens({
  x,
  y,
  n,
  kind,
  shown,
  animate,
  label,
}: {
  x: number
  y: number
  n: number
  kind: "context" | "target" | "predicted"
  shown: boolean
  animate: boolean
  label?: string
}) {
  return (
    <g style={fade(shown, animate, 260)}>
      {label ? (
        <text x={x} y={y - 7} className="font-mono uppercase" style={{ fontSize: 9.5, letterSpacing: "0.08em", fill: "var(--muted)" }}>
          {label}
        </text>
      ) : null}
      {Array.from({ length: n }, (_, i) => (
        <rect
          key={i}
          x={x + i * 16}
          y={y}
          width={12}
          height={12}
          rx={2}
          strokeWidth={1.5}
          style={
            kind === "predicted"
              ? { fill: "var(--accent)" }
              : kind === "target"
                ? { fill: "none", stroke: "var(--fg)" }
                : { fill: "var(--muted)", opacity: 0.55 }
          }
        />
      ))}
    </g>
  )
}

export default function JepaLearns() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useHydrationSafeReducedMotion()
  const settled = useSettledInView(ref, 0.4)
  // The server sends the whole diagram (the last step). Mounted below the
  // fold with motion allowed, it rewinds to step 1 and plays through once
  // the visitor stops on it. Choosing a step stops the tour.
  const [step, setStep] = useState<number>(LAST)
  const [animate, setAnimate] = useState(false)
  const touring = useRef(false)
  const started = useRef(false)
  const timers = useRef<number[]>([])

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    touring.current = false
  }

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = ref.current?.getBoundingClientRect()
    if (box && box.top > window.innerHeight) {
      setStep(1)
      touring.current = true
    }
  }, [])

  // Starts once and then runs to the end, even if the visitor scrolls on.
  useEffect(() => {
    if (!settled || !touring.current || started.current || reduced) return
    started.current = true
    setAnimate(true)
    timers.current = [2, 3, 4, 5].map((s, i) => window.setTimeout(() => setStep(s), 1600 + i * 2600))
    timers.current.push(window.setTimeout(() => (touring.current = false), 1600 + 3 * 2600))
  }, [settled, reduced])

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const on = (s: number) => step >= s
  const is = (s: number) => step === s
  const a = animate && !reduced
  const edge = (s: number) => ({ order: 0, shown: on(s), animate: a })

  const wide = (
    <svg viewBox="0 0 720 300" className="hidden h-auto w-full md:block" aria-hidden>
      <Slice x={8} y={67} step={step} animate={a} />

      <FlowEdge d="M150,100 C174,100 172,70 196,70" head={{ x: 196, y: 70, dir: "right" }} {...edge(2)} />
      <FlowEdge d="M152,122 C178,122 170,232 196,232" head={{ x: 196, y: 232, dir: "right" }} accent {...edge(2)} />
      <Box x={196} y={38} w={140} h={66} title="Context encoder" lines={["sees only the", "visible patches"]} shown={on(2)} active={is(2)} animate={a} />
      <Box x={196} y={200} w={140} h={66} title="Target encoder" lines={["a slow-moving", "copy (EMA)"]} shown={on(2)} active={is(2)} animate={a} />
      <FlowEdge d="M336,70 H352" {...edge(2)} />
      <Tokens x={354} y={64} n={5} kind="context" label="context" shown={on(2)} animate={a} />
      <FlowEdge d="M336,232 H606" head={{ x: 606, y: 232, dir: "right" }} {...edge(2)} />
      <Tokens x={610} y={226} n={4} kind="target" label="target" shown={on(2)} animate={a} />

      <FlowEdge d="M434,70 H466" head={{ x: 466, y: 70, dir: "right" }} {...edge(3)} />
      <Box x={466} y={38} w={130} h={66} title="Predictor" lines={["guesses the", "hidden block"]} shown={on(3)} active={is(3)} animate={a} />
      <FlowEdge d="M596,70 H606" {...edge(3)} />
      <Tokens x={610} y={64} n={4} kind="predicted" label="predicted" shown={on(3)} animate={a} />

      <g style={fade(on(4), a)}>
        <line x1={634} x2={634} y1={84} y2={206} strokeWidth={is(4) ? 1.75 : 1.25} strokeDasharray="4 3" style={{ stroke: "var(--accent)" }} />
        <circle cx={634} cy={145} r={11} strokeWidth={1.5} style={{ fill: "var(--bg)", stroke: "var(--accent)" }} />
        <text x={634} y={149} textAnchor="middle" className="font-mono" style={{ fontSize: 12, fontWeight: 700, fill: "var(--accent)" }}>
          ≈
        </text>
        <text x={616} y={133} textAnchor="end" className="font-mono" style={{ fontSize: 12, fontWeight: 600, fill: "var(--fg)" }}>
          L1 loss
        </text>
        <text x={616} y={150} textAnchor="end" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
          on embeddings,
        </text>
        <text x={616} y={165} textAnchor="end" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
          not pixels
        </text>
      </g>

      <g style={fade(on(5), a)}>
        <line x1={390} x2={390} y1={80} y2={120} strokeWidth={1.25} strokeDasharray="3 3" style={{ stroke: "var(--accent)" }} />
        <rect x={322} y={120} width={136} height={56} rx={4} strokeWidth={is(5) ? 1.75 : 1.25} strokeDasharray="5 3" style={{ fill: "color-mix(in oklab, var(--accent) 10%, var(--bg))", stroke: "var(--accent)" }} />
        <text x={390} y={142} textAnchor="middle" className="font-mono" style={{ fontSize: 12, fontWeight: 600, fill: "var(--fg)" }}>
          + KL term
        </text>
        <text x={390} y={160} textAnchor="middle" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
          256-number latent
        </text>
      </g>
    </svg>
  )

  const stacked = (
    <svg viewBox="0 0 340 480" className="mx-auto block h-auto w-full max-w-[400px] md:hidden" aria-hidden>
      <Slice x={97} y={0} step={step} animate={a} />

      <FlowEdge d="M132,160 C132,184 80,178 80,198" head={{ x: 80, y: 198, dir: "down" }} {...edge(2)} />
      <FlowEdge d="M236,53 C296,53 260,170 260,198" head={{ x: 260, y: 198, dir: "down" }} accent {...edge(2)} />
      <Box x={0} y={198} w={160} h={52} title="Context encoder" lines={["sees visible patches"]} shown={on(2)} active={is(2)} animate={a} size={12} />
      <Box x={180} y={198} w={160} h={52} title="Target encoder" lines={["slow copy (EMA)"]} shown={on(2)} active={is(2)} animate={a} size={12} />
      <FlowEdge d="M80,250 V270" {...edge(2)} />
      <Tokens x={42} y={272} n={5} kind="context" shown={on(2)} animate={a} />
      <FlowEdge d="M260,250 V386" head={{ x: 260, y: 386, dir: "down" }} {...edge(2)} />

      <FlowEdge d="M80,286 V304" head={{ x: 80, y: 304, dir: "down" }} {...edge(3)} />
      <Box x={0} y={304} w={160} h={52} title="Predictor" lines={["guesses the hidden"]} shown={on(3)} active={is(3)} animate={a} size={12} />
      <FlowEdge d="M80,356 V386" head={{ x: 80, y: 386, dir: "down" }} {...edge(3)} />
      <Tokens x={50} y={390} n={4} kind="predicted" shown={on(3)} animate={a} />
      <Tokens x={230} y={390} n={4} kind="target" shown={on(2)} animate={a} />

      <g style={fade(on(4), a)}>
        <line x1={114} x2={226} y1={396} y2={396} strokeWidth={1.5} strokeDasharray="4 3" style={{ stroke: "var(--accent)" }} />
        <circle cx={170} cy={396} r={10} strokeWidth={1.5} style={{ fill: "var(--bg)", stroke: "var(--accent)" }} />
        <text x={170} y={400} textAnchor="middle" className="font-mono" style={{ fontSize: 11, fontWeight: 700, fill: "var(--accent)" }}>
          ≈
        </text>
        <text x={170} y={426} textAnchor="middle" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
          L1 loss on embeddings
        </text>
      </g>

      <g style={fade(on(5), a)}>
        <rect x={70} y={440} width={200} height={36} rx={4} strokeWidth={1.5} strokeDasharray="5 3" style={{ fill: "color-mix(in oklab, var(--accent) 10%, var(--bg))", stroke: "var(--accent)" }} />
        <text x={170} y={463} textAnchor="middle" className="font-mono" style={{ fontSize: 12, fontWeight: 600, fill: "var(--fg)" }}>
          + KL term, 256-d latent
        </text>
      </g>
    </svg>
  )

  const current = STEPS[step - 1]

  return (
    <figure ref={ref} className="rounded border border-border bg-card/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">How a JEPA learns</p>
        <p className="font-mono text-xs tracking-[0.1em] text-muted-foreground">Schematic</p>
      </div>
      <p className="mt-4 min-h-[2lh] font-display text-lg leading-snug tracking-tight text-foreground sm:min-h-0 sm:text-xl">
        {current.head}
      </p>

      <div
        role="img"
        aria-label="A brain scan cut into patches with one block hidden. A context encoder reads the visible patches and a slow-moving copy, the target encoder, reads the hidden block. A predictor guesses the hidden block's embeddings from the context, and an L1 loss compares the guess with the target embeddings. The variational version adds a KL term on a 256-number latent."
        className="mt-4 rounded border border-border bg-background px-3 py-4 sm:px-4"
      >
        {wide}
        {stacked}
      </div>

      <div role="group" aria-label="Steps" className="mt-4 flex flex-wrap gap-2 font-mono text-xs uppercase tracking-[0.12em]">
        {STEPS.map((s, i) => (
          <button
            key={s.tab}
            type="button"
            aria-pressed={step === i + 1}
            onClick={() => {
              stop()
              setAnimate(true)
              setStep(i + 1)
            }}
            className={`flex h-11 items-center gap-2 rounded border px-3 uppercase transition-[color,background-color,border-color,transform] duration-150 [transition-timing-function:var(--ease-out-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] ${
              step === i + 1 ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="text-accent">{i + 1}</span>
            {s.tab}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="mt-4 min-h-[4lh] border-t border-border pt-4 text-sm leading-relaxed text-foreground sm:min-h-[3lh]">
        {current.live}
      </p>
    </figure>
  )
}
