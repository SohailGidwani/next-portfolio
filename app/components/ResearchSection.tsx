"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowUpRight, FlaskConical } from "lucide-react"
import SectionHeading from "./SectionHeading"
import CardDeck from "./CardDeck"
import InteractiveCard from "./ui/InteractiveCard"
import { triggerHaptic } from "./ui/haptics"
import { CARD_VISUALS } from "@/app/research/components/cardVisuals"
import { cardSpan, SPAN_CLASS } from "@/app/utils/cardSpan"
import { getResearchRoots, STATUS_META, type ResearchEntry, type ResearchStatus } from "@/app/data/research"

// Settled work first, so the published paper leads.
const ORDER: ResearchStatus[] = ["published", "accepted", "in-review", "in-progress", "planned"]

// The card visuals put the legend beside the drawing on phones and under it
// from 640px up. Here they sit in a band, which is too narrow for side by
// side until 1024px (a 360px phone, or two cards sharing a row), so the
// legend goes under the drawing below that and beside it from there.
// Bands sharing a row keep one fixed height so the titles line up.
const STACK = "[&>div]:flex-col [&>div]:items-center [&>div]:gap-3"
// Three to a row, the bands are narrow again from 1200px until 1360px.
const ROW =
  "lg:[&>div]:flex-row lg:[&>div]:gap-5 wide:[&>div]:flex-col wide:[&>div]:gap-3 min-[1360px]:[&>div]:flex-row min-[1360px]:[&>div]:gap-5"
// The home page shows this many; the rest are on /research.
const SHOWN = 6

function ResearchCard({ entry, primary, index, span }: { entry: ResearchEntry; primary: boolean; index: number; span: string }) {
  const Visual = CARD_VISUALS[entry.id]
  const [replay, setReplay] = useState(0)
  const status = STATUS_META[entry.status]
  const href = entry.href ?? "/research"

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      viewport={{ once: true }}
      className={`${primary ? "sm:col-span-2" : ""} ${span}`}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setReplay((n) => n + 1)
      }}
    >
      <InteractiveCard
        pressable
        className={`group flex h-full cursor-pointer flex-col rounded border border-foreground/10 bg-card2 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-accent/40 hover:shadow-card-hover ${
          primary ? "p-6 wide:p-5" : "p-5"
        }`}
      >
        <Link href={href} className="absolute inset-0 z-0 rounded" aria-label={`${entry.shortTitle}: read the paper's page`}>
          <span className="sr-only">Read about {entry.shortTitle}</span>
        </Link>

        <div className={primary ? "flex flex-col sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-10 wide:flex wide:items-stretch wide:gap-0" : "flex flex-col"}>
          {Visual ? (
            // pointer-events-none so the drawing is part of the card's click
            // target rather than swallowing it.
            <div
              className={`pointer-events-none order-first mb-5 flex min-h-52 items-center justify-center rounded border border-border bg-background px-4 py-5 ${STACK} ${ROW} ${
                primary ? "sm:order-last sm:mb-0 sm:px-8 lg:h-52 lg:py-0 wide:order-first wide:mb-5 wide:h-72 wide:px-4 min-[1360px]:h-52" : "sm:h-52 sm:py-0 wide:h-72 min-[1360px]:h-52"
              }`}
            >
              <Visual replay={replay} />
            </div>
          ) : null}

          <div className="min-w-0">
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.22em] text-accent">
                <FlaskConical className="h-3 w-3" aria-hidden />
                Paper
              </span>
              <span
                className={`inline-flex shrink-0 items-center rounded-[3px] border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.15em] ${status.badge}`}
              >
                {status.label}
              </span>
            </div>
            <h3 className={`mt-3 font-display text-foreground ${primary ? "text-2xl wide:text-xl" : "text-xl"}`}>{entry.shortTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{entry.headline}</p>
            {/* Not on phones: three stacked numbers would stretch every card
                in the deck to match this one. */}
            {primary && entry.metrics ? (
              <div className="mt-5 hidden flex-wrap gap-x-6 gap-y-3 sm:flex wide:hidden">
                {entry.metrics.map((m) => (
                  <div key={m.label} className="border-l-2 border-accent/40 pl-3">
                    <p className="font-mono text-lg font-medium leading-none text-foreground">{m.value}</p>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{m.label}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div aria-hidden className="grow" />
        <p className="mt-5 text-pretty font-mono text-[11px] uppercase leading-relaxed tracking-[0.15em] text-muted-foreground">
          {/* The year rides with the venue's last word, never alone. */}
          {entry.venue.split(" ").slice(0, -1).join(" ")}{" "}
          <span className="whitespace-nowrap">
            {entry.venue.split(" ").at(-1)} · {entry.year}
          </span>
        </p>
      </InteractiveCard>
    </motion.div>
  )
}

/**
 * Research on the home page: every paper as a card, the settled one wide on
 * top and the rest two to a row beneath it, like Projects. Phones get a
 * swipeable deck. The full write-ups live on /research.
 */
export default function ResearchSection() {
  const papers = getResearchRoots()
    .slice()
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status))
    .slice(0, SHOWN)

  return (
    <section id="research" className="section-y">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading>Research</SectionHeading>
          <Link href="/research" className="btn-secondary" onClick={() => triggerHaptic()}>
            View all
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-10">
          <CardDeck label="Research" className="sm:grid sm:grid-cols-2 sm:gap-6 wide:grid-cols-12 wide:gap-4">
            {papers.map((entry, i) => (
              <ResearchCard key={entry.id} entry={entry} primary={i === 0} index={i} span={SPAN_CLASS[cardSpan(i, papers.length)]} />
            ))}
          </CardDeck>
        </div>
      </div>
    </section>
  )
}
