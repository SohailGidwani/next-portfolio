"use client"

import { useState } from "react"
import Image, { StaticImageData } from "next/image"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/app/components/ui/dialog"
import { useMediaQuery } from "@/app/hooks/useMediaQuery"
import { useSheetDrag } from "@/app/hooks/useSheetDrag"
import { triggerHaptic } from "./ui/haptics"
import SectionHeading from "./SectionHeading"
import AskPandaAI from "@/public/images/AskPandaAI-Certificate.jpg"
import fullstack from "@/public/images/0-100 Full stack dev course.png"
import rubix from "@/public/images/Rubix-hackathon.png"
import techathon from "@/public/images/Tech-a-thon-IIFL.jpg"

interface Win {
  title: string
  issuer: string
  date: string
  year: string
  tag: string
  description: string
  image: StaticImageData
}

const featuredWin: Win = {
  title: "Certificate of Achievement · AskPandaAI",
  issuer: "CTO · IIFL Finance Ltd",
  date: "Jun 2024",
  year: "2024",
  tag: "Award",
  description:
    "Designed and built AskPandaAI, an NLP-powered chatbot that gave IIFL employees real-time access to internal financial data. Recognized with a Certificate of Achievement from the CTO after it cut internal support tickets across the org.",
  image: AskPandaAI,
}

const ledgerWins: Win[] = [
  {
    title: "0-100 Full Stack Web Development",
    issuer: "Harkirat Singh",
    date: "Apr 2024",
    year: "2024",
    tag: "Certification",
    description:
      "Mastered full-stack development, backend architecture, DevOps practices, and cloud deployment.",
    image: fullstack,
  },
  {
    title: "Tech-a-thon · 1st Prize",
    issuer: "IIFL",
    date: "Oct 2023",
    year: "2023",
    tag: "Hackathon",
    description: "Won 1st prize for an AI-powered customer support chatbot.",
    image: techathon,
  },
  {
    title: "Rubix Hackathon · Finalist",
    issuer: "CSI · TSEC",
    date: "Jan 2022",
    year: "2022",
    tag: "Hackathon",
    description:
      "Built a healthcare consultation web app with the MERN stack. Reached the finals out of 50+ competing teams.",
    image: rubix,
  },
]

export default function Triumphs() {
  const [selected, setSelected] = useState<Win | null>(null)
  // The certificate shown beside the list on wide screens.
  const [pointed, setPointed] = useState<Win>(featuredWin)
  // Drag only where the dialog is a bottom sheet: above sm it is centred by a
  // transform that a drag write would clobber.
  const isPhone = useMediaQuery("(max-width: 639px)")
  const { sheetRef, sheetHandlers } = useSheetDrag(() => setSelected(null), isPhone)

  // Wide screens already show the certificate beside the list, so there a
  // click just picks it; everywhere else it opens.
  const beside = useMediaQuery("(min-width: 1200px)")

  const openModal = (win: Win) => {
    triggerHaptic()
    if (beside) {
      setPointed(win)
      return
    }
    setSelected(win)
  }

  return (
    <section id="triumphs" className="section-y">
      <div className="container mx-auto px-4">
        <SectionHeading>Wins</SectionHeading>

        <div className="wide:mt-10 wide:grid wide:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] wide:gap-10">
        <div className="min-w-0">
        {/* Featured win */}
        <motion.button
          type="button"
          onClick={() => openModal(featuredWin)}
          onPointerEnter={() => setPointed(featuredWin)}
          onFocus={() => setPointed(featuredWin)}
          aria-pressed={beside ? pointed === featuredWin : undefined}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          viewport={{ once: true }}
          className="group mt-10 w-full wide:mt-0 rounded border border-border border-l-2 border-l-accent bg-card/80 p-6 text-left transition active:scale-[0.99] hover:border-b-accent/50 hover:border-r-accent/50 hover:border-t-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:p-8"
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
            Featured · {featuredWin.tag}
          </p>
          <h3 className="mt-3 font-display text-2xl text-foreground sm:text-3xl">
            {featuredWin.title}
          </h3>
          {/* The date travels as one piece: phones otherwise left the year
              alone on its own line. */}
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {featuredWin.issuer} · <span className="whitespace-nowrap">{featuredWin.date}</span>
          </p>
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">{featuredWin.description}</p>
          <span className="link-action mt-5 group-hover:underline wide:hidden">
            View certificate
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </span>
        </motion.button>

        {/* Ledger */}
        <div className="mt-8 border-t border-border">
          {ledgerWins.map((win, index) => (
            <motion.button
              key={win.title}
              type="button"
              onClick={() => openModal(win)}
              onPointerEnter={() => setPointed(win)}
              onFocus={() => setPointed(win)}
              aria-pressed={beside ? pointed === win : undefined}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
              viewport={{ once: true }}
              className="group grid w-full grid-cols-1 gap-1.5 border-b border-border px-1 py-4 text-left transition wide:grid-cols-[56px_1fr] wide:px-4 wide:aria-pressed:bg-card active:scale-[0.99] hover:bg-card/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:grid-cols-[56px_1fr_auto] sm:items-center sm:gap-6 sm:py-5"
            >
              <span className="font-mono text-[11px] tracking-[0.2em] text-accent">{win.year}</span>
              <span className="min-w-0">
                <span className="row-lead block font-display text-base text-foreground sm:text-lg">
                  {win.title}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {win.issuer}
                  <span className="font-mono uppercase tracking-[0.15em] text-muted-foreground">
                    {" "}
                    · {win.tag}
                  </span>
                </span>
              </span>
              <span className="link-action group-hover:underline wide:hidden">
                Certificate
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </span>
            </motion.button>
          ))}
        </div>
        </div>

        {/* The one being pointed at. */}
        <div className="relative hidden min-h-0 overflow-hidden rounded border border-border bg-card/40 wide:block">
          {[featuredWin, ...ledgerWins].map((win) => (
            <Image
              key={win.title}
              src={win.image}
              alt={pointed === win ? `${win.title}, ${win.issuer}` : ""}
              fill
              placeholder="blur"
              sizes="(min-width: 1200px) 45vw, 1px"
              className={`object-contain p-6 transition-[opacity,transform] duration-300 [transition-timing-function:var(--ease-arrive)] ${
                pointed === win ? "opacity-100" : "scale-[0.985] opacity-0"
              }`}
            />
          ))}
          <span
            aria-hidden
            key={pointed.title}
            className="win-stamp absolute bottom-8 right-8 rounded-[3px] border-2 border-accent bg-background/90 px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent"
          >
            {pointed.tag} · {pointed.year}
          </span>
        </div>
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        {selected && (
          <DialogContent
            ref={sheetRef}
            {...sheetHandlers}
            style={isPhone ? { touchAction: "none" } : undefined}
            className="sheet-on-mobile bottom-0 left-0 right-0 top-auto max-h-[85vh] w-full max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-none rounded-t-md border-x-0 border-b-0 border-border bg-card pb-[calc(env(safe-area-inset-bottom)+1rem)] sm:bottom-auto sm:left-[50%] sm:top-[50%] sm:max-w-3xl sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded sm:border-x sm:border-b sm:pb-6">
            {/* Grabber: the same affordance as the nav and chapter sheets. */}
            <div aria-hidden className="mx-auto mb-1 h-1 w-9 shrink-0 rounded-[2px] bg-border sm:hidden" />
            <DialogHeader>
              <DialogTitle className="font-display text-2xl text-foreground">{selected.title}</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {selected.issuer} · {selected.date}
              </DialogDescription>
            </DialogHeader>
            <div className="relative mt-4 aspect-video w-full overflow-hidden rounded border border-border bg-background/50">
              <Image
                src={selected.image}
                alt={selected.title}
                fill
                placeholder="blur"
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 700px"
              />
              <span
                aria-hidden
                className="win-stamp absolute bottom-3 right-3 rounded-[3px] border-2 border-accent bg-background/90 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-accent sm:bottom-5 sm:right-5 sm:text-xs"
              >
                {selected.tag} · {selected.year}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{selected.description}</p>
          </DialogContent>
        )}
      </Dialog>
    </section>
  )
}
