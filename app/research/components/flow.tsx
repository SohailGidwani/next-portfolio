"use client"

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { useDiagramInstance, useDiagramVertical } from "@/app/components/DiagramOrientation"
import { useSettledInView } from "@/app/hooks/useSettledInView"

// Building blocks for the method diagrams on the research pages: boxes,
// connectors that draw themselves once, and a figure that DiagramLightbox can
// enlarge. Each diagram is drawn twice by hand, wide for desktop and stacked
// for phones, so the text stays readable at both sizes.

const EASE = "cubic-bezier(0.25, 1, 0.5, 1)" // --ease-out-soft

export type Tone = "plain" | "accent"

/**
 * The server sends the finished diagram. Mounted below the fold, its
 * connectors are hidden and then draw once the visitor stops on it. The
 * enlarged copies inside the lightbox always show the finished state.
 */
export function useDrawOnce(ref: RefObject<HTMLElement | null>) {
  const instance = useDiagramInstance()
  const settled = useSettledInView(ref, 0.35)
  const [shown, setShown] = useState(true)
  const [animate, setAnimate] = useState(false)
  const played = useRef(false)

  useEffect(() => {
    if (instance !== "inline") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = ref.current?.getBoundingClientRect()
    if (box && box.top > window.innerHeight) setShown(false)
  }, [instance, ref])

  useEffect(() => {
    if (!settled || shown || played.current) return
    played.current = true
    const frame = requestAnimationFrame(() => {
      setAnimate(true)
      setShown(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [settled, shown])

  return { shown, animate }
}

export function FlowBox({
  x,
  y,
  w,
  h,
  title,
  lines = [],
  tone = "plain",
  size = 13,
}: {
  x: number
  y: number
  w: number
  h: number
  title: string
  lines?: string[]
  tone?: Tone
  size?: number
}) {
  const cx = x + w / 2
  const accent = tone === "accent"
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={4}
        strokeWidth={accent ? 1.5 : 1}
        style={{
          fill: accent ? "color-mix(in oklab, var(--accent) 10%, var(--bg))" : "var(--card)",
          stroke: accent ? "var(--accent)" : "var(--border)",
        }}
      />
      <text x={cx} y={y + 22} textAnchor="middle" className="font-mono" style={{ fontSize: size, fontWeight: 600, fill: "var(--fg)" }}>
        {title}
      </text>
      {lines.map((line, i) => (
        <text key={line + i} x={cx} y={y + 40 + i * 16} textAnchor="middle" className="font-mono" style={{ fontSize: 11, fill: "var(--muted)" }}>
          {line}
        </text>
      ))}
    </g>
  )
}

/** A step name above a column of the wide layout. */
export function FlowHeader({ x, y = 12, children, accent }: { x: number; y?: number; children: ReactNode; accent?: boolean }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      className="font-mono uppercase"
      style={{ fontSize: 10, letterSpacing: "0.08em", fill: accent ? "var(--accent)" : "var(--muted)" }}
    >
      {children}
    </text>
  )
}

/**
 * A connector that draws itself in `order`, with its arrowhead appearing as
 * the line arrives. `head` is where the arrow points and which way.
 */
export function FlowEdge({
  d,
  order,
  shown,
  animate,
  head,
  accent,
}: {
  d: string
  order: number
  shown: boolean
  animate: boolean
  head?: { x: number; y: number; dir: "right" | "down" }
  accent?: boolean
}) {
  const delay = 120 + order * 220
  const color = accent ? "var(--accent)" : "var(--muted)"
  const arrow = head
    ? head.dir === "right"
      ? `M${head.x - 7},${head.y - 4} L${head.x},${head.y} L${head.x - 7},${head.y + 4} Z`
      : `M${head.x - 4},${head.y - 7} L${head.x},${head.y} L${head.x + 4},${head.y - 7} Z`
    : null
  return (
    <g>
      {/* pathLength normalises the dash so one offset hides the whole line. */}
      <path
        d={d}
        fill="none"
        strokeWidth={accent ? 1.75 : 1.25}
        pathLength={1}
        strokeDasharray="1"
        style={{
          stroke: color,
          strokeDashoffset: shown ? 0 : 1,
          transition: animate ? `stroke-dashoffset 480ms ${EASE} ${delay}ms` : "none",
        }}
      />
      {arrow ? (
        <path
          d={arrow}
          style={{
            fill: color,
            opacity: shown ? 1 : 0,
            transition: animate ? `opacity 160ms linear ${delay + 400}ms` : "none",
          }}
        />
      ) : null}
    </g>
  )
}

/**
 * The figure shell. Inline it shows the wide drawing from md up and the
 * stacked one below; inside DiagramLightbox only the copy that fits the
 * dialog is rendered, since the lightbox stretches every svg it contains.
 */
export function FlowFigure({
  figureRef,
  label,
  wide,
  stacked,
  caption,
}: {
  figureRef: RefObject<HTMLElement | null>
  label: string
  wide: { viewBox: string; body: ReactNode }
  stacked: { viewBox: string; body: ReactNode }
  caption: ReactNode
}) {
  const instance = useDiagramInstance()
  const vertical = useDiagramVertical()
  const showWide = instance === "inline" || (instance === "dialog-h" && !vertical)
  const showStacked = instance === "inline" || vertical
  return (
    <figure ref={figureRef} className="m-0">
      <div className="rounded border border-border bg-card/40 p-4 sm:p-5">
        {showWide ? (
          <svg
            viewBox={wide.viewBox}
            role="img"
            aria-label={label}
            className={instance === "inline" ? "hidden h-auto w-full md:block" : "h-auto w-full"}
          >
            {wide.body}
          </svg>
        ) : null}
        {showStacked ? (
          <svg
            viewBox={stacked.viewBox}
            role="img"
            aria-label={label}
            className={instance === "inline" ? "mx-auto block h-auto w-full max-w-[400px] md:hidden" : "mx-auto h-auto w-full"}
          >
            {stacked.body}
          </svg>
        ) : null}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{caption}</p>
    </figure>
  )
}
