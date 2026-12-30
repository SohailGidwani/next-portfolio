"use client"

import { useState, type PointerEvent } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Brain,
  FlaskConical,
  ArrowUpRight,
  GitBranch,
  CornerDownRight,
} from "lucide-react"
import InteractiveCard from "@/app/components/ui/InteractiveCard"
import PageNav from "@/app/components/PageNav"
import { ORCID_URL, SCHOLAR_URL } from "@/app/data/profiles"
import { CARD_VISUALS } from "./cardVisuals"
import { cardSpan, SPAN_CLASS } from "@/app/utils/cardSpan"
import {
  getResearchRoots,
  getExtensions,
  STATUS_META,
  type ResearchEntry,
  type ResearchStatus,
} from "@/app/data/research"

function StatusBadge({ status }: { status: ResearchEntry["status"] }) {
  const meta = STATUS_META[status]
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-[3px] border px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.18em] ${meta.badge}`}
    >
      {meta.label}
    </span>
  )
}

// Cards are grouped by where each paper stands. A group of one gets the full
// width; two or more sit side by side from 1024px up.
const GROUPS: { label: string; statuses: ResearchStatus[] }[] = [
  { label: "Published", statuses: ["published"] },
  { label: "Accepted", statuses: ["accepted"] },
  { label: "Under review", statuses: ["in-review"] },
  { label: "In progress", statuses: ["in-progress", "planned"] },
]

/**
 * `compact` is for a card sharing its row: from 1024px up the visual moves
 * above the text in its own band, instead of taking a column beside it.
 */
function ResearchCard({ entry, compact = false }: { entry: ResearchEntry; compact?: boolean }) {
  const isExtension = entry.kind === "extension"
  const Visual = CARD_VISUALS[entry.id]
  const [replay, setReplay] = useState(0)

  const inner = (
    <InteractiveCard
      className={`group relative flex h-full flex-col rounded border bg-card/80 p-5 shadow-card transition-colors sm:p-6 ${
        isExtension
          ? "border-dashed border-border hover:border-accent/40"
          : "border-border hover:border-accent/40"
      } ${entry.href ? "cursor-pointer" : "cursor-default"}`}
    >
      {/* Type + status */}
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.22em] text-accent">
          {isExtension ? (
            <>
              <GitBranch className="h-3 w-3" />
              Extension
            </>
          ) : entry.kind === "study" ? (
            <>
              <Brain className="h-3 w-3" />
              Study
            </>
          ) : (
            <>
              <FlaskConical className="h-3 w-3" />
              Paper
            </>
          )}
        </span>
        <StatusBadge status={entry.status} />
      </div>

      {/* Extends hint */}
      {isExtension ? (
        <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
          <CornerDownRight className="h-3 w-3" />
          Extends MEMOIR-VLM
        </p>
      ) : null}

      <div
        className={
          Visual
            ? `sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8 ${compact ? "lg:flex lg:flex-col lg:gap-0" : ""}`
            : undefined
        }
      >
        <div>
          {/* Title */}
          <h3
            className={`mt-3 font-display tracking-tight text-foreground ${
              isExtension ? "text-lg" : "text-xl sm:text-2xl"
            }`}
          >
            {entry.shortTitle}
          </h3>
          <p className="mt-1 text-sm leading-snug text-muted-foreground">
            {entry.title}
          </p>

          {/* Summary */}
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {entry.summary}
          </p>

          {/* Metrics */}
          {entry.metrics && entry.metrics.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
              {entry.metrics.map((m) => (
                <div key={m.label} className="border-l-2 border-accent/40 pl-3">
                  <p className="font-mono text-lg font-medium leading-none text-foreground">
                    {m.value}
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        {Visual ? (
          <div
            // The drawing sits on the page colour, a panel inset in the card.
            // Its legend goes under it until there is room beside it.
            className={`mt-5 flex items-center justify-center rounded border border-border bg-background px-4 py-5 sm:mt-4 sm:px-6 [&>div]:flex-col [&>div]:items-center [&>div]:gap-3 lg:[&>div]:flex-row lg:[&>div]:gap-5 ${
              compact ? "lg:order-first lg:mb-1 lg:h-60 lg:px-4 lg:py-0" : ""
            }`}
          >
            <Visual replay={replay} />
          </div>
        ) : null}
      </div>

      {/* Tags */}
      <div className="mt-5 flex flex-wrap gap-2">
        {entry.tags.map((t) => (
          <span
            key={t}
            className="rounded-[3px] border border-border bg-background/60 px-2 py-0.5 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground"
          >
            {t}
          </span>
        ))}
      </div>

      {/* Footer, pinned to the bottom so cards sharing a row line up. */}
      <div aria-hidden className="grow" />
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
        <span className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
          {entry.venue} · {entry.year}
        </span>
        {/* No placeholder when there is no write-up: the status badge
            already says the work is in progress. */}
        {entry.href ? (
          <span className="link-action shrink-0 group-hover:underline">
            Read
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </span>
        ) : null}
      </div>
    </InteractiveCard>
  )

  const onPointerEnter = Visual
    ? (e: PointerEvent) => {
        if (e.pointerType === "mouse") setReplay((n) => n + 1)
      }
    : undefined

  if (entry.href) {
    return (
      <Link href={entry.href} className="block h-full" onPointerEnter={onPointerEnter}>
        {inner}
      </Link>
    )
  }
  return (
    <div className="h-full" onPointerEnter={onPointerEnter}>
      {inner}
    </div>
  )
}

function LineageRow({
  entry,
  isFirst,
  isLast,
  index,
}: {
  entry: ResearchEntry
  isFirst: boolean
  isLast: boolean
  index: number
}) {
  const isExtension = entry.kind === "extension"

  return (
    <motion.div
      // Opacity only, like every card entrance on the site, and the same on
      // the server and in the browser whatever the motion setting, so the
      // page hydrates cleanly under reduced motion too.
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="relative pb-6 pl-12 last:pb-0 sm:pl-16"
    >
      {/* Incoming spine segment (top → node) */}
      {!isFirst ? (
        <span className="absolute left-6 top-0 h-7 w-px -translate-x-1/2 bg-accent/30 sm:left-8" />
      ) : null}
      {/* Outgoing spine segment (node → bottom) */}
      {!isLast ? (
        <span className="absolute left-6 top-7 bottom-0 w-px -translate-x-1/2 bg-accent/30 sm:left-8" />
      ) : null}
      {/* Branch stub to extension card */}
      {isExtension ? (
        <span className="absolute left-6 top-7 w-6 border-t border-dashed border-accent/40 sm:left-8 sm:w-8" />
      ) : null}
      {/* Node */}
      {isExtension ? (
        <span className="absolute left-6 top-7 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent bg-background sm:left-8" />
      ) : (
        <span className="absolute left-6 top-7 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_18%,transparent)] sm:left-8" />
      )}

      <ResearchCard entry={entry} />
    </motion.div>
  )
}

function ResearchGroup({ root, idx, compact }: { root: ResearchEntry; idx: number; compact?: boolean }) {
  const extensions = getExtensions(root.id)
  const rows = [root, ...extensions]

  // The spine and nodes only mean something when a paper has extensions to
  // connect. A lone entry gets the card alone, flush with the page header,
  // instead of an indent and a dot that point at nothing.
  if (extensions.length === 0) {
    return (
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="h-full"
      >
        <ResearchCard entry={root} compact={compact} />
      </motion.section>
    )
  }

  return (
    <section className="relative">
      {rows.map((entry, i) => (
        <LineageRow
          key={entry.id}
          entry={entry}
          isFirst={i === 0}
          isLast={i === rows.length - 1}
          index={idx + i}
        />
      ))}
    </section>
  )
}

export default function ResearchHub() {
  const roots = getResearchRoots()
  const groups = GROUPS.map((g) => ({
    label: g.label,
    entries: roots.filter((r) => g.statuses.includes(r.status)),
  })).filter((g) => g.entries.length > 0)

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ─── Top nav ─── */}
      <PageNav
        items={[
          { label: "Portfolio", icon: "home", href: "/#experience" },
          { label: "Research", icon: "research" },
        ]}
      />

      {/* ─── Header ─── */}
      <div className="border-b border-border bg-card/40 py-16 sm:py-20">
        <div className="container mx-auto px-4">
          {/* Static, like every primary heading on the site: readable in the
              server HTML before any script runs. */}
          <div className="max-w-3xl">
            <h1 className="font-display mb-5 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Research &amp; ongoing work
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Published papers and studies still in progress, from my research
              at Keck School of Medicine of USC. Each paper links to its full
              write-up.
            </p>
            <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a href={ORCID_URL} target="_blank" rel="noreferrer" className="link-action">
                ORCID
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
              <a href={SCHOLAR_URL} target="_blank" rel="noreferrer" className="link-action">
                Google Scholar
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* ─── Papers, grouped by status ─── */}
      <div className="py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl space-y-12 wide:max-w-none">
            {groups.map((group) => (
              <section key={group.label} aria-labelledby={`group-${group.label}`}>
                <h2
                  id={`group-${group.label}`}
                  className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground"
                >
                  {group.label}
                </h2>
                <div className={group.entries.length > 1 ? "grid gap-6 lg:grid-cols-2 wide:grid-cols-12 wide:gap-4" : undefined}>
                  {group.entries.map((root, i, all) => (
                    <div key={root.id} className={all.length > 1 ? SPAN_CLASS[cardSpan(i, all.length)] : undefined}>
                      <ResearchGroup root={root} idx={roots.indexOf(root)} compact={all.length > 1} />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
