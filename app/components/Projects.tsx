"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Badge } from "@/app/components/ui/badge"
import { ArrowUpRight, ExternalLink, Github } from "lucide-react"
import { triggerHaptic } from "./ui/haptics"
import SectionHeading from "./SectionHeading"
import CardDeck from "./CardDeck"
import ProjectGlyph from "./ProjectGlyph"
import InteractiveCard from "./ui/InteractiveCard"
import { projects } from "@/app/data/projects"
import { cardSpan, SPAN_CLASS } from "@/app/utils/cardSpan"

export default function Projects() {
  // Home shows the featured subset (1 primary + 2×2 grid); /projects has everything.
  const [primary, ...rest] = projects.filter((p) => p.featured)

  return (
    <section id="projects" className="section-y">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading>Projects</SectionHeading>
          <Link
            href="/projects"
            className="btn-secondary"
            onClick={() => triggerHaptic()}
          >
            View all
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10">
          <CardDeck label="Projects" className="sm:grid sm:grid-cols-2 sm:gap-6 wide:grid-cols-12 wide:gap-4">
              {primary && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    viewport={{ once: true }}
                    className="sm:col-span-2 wide:col-span-7"
                  >
                  <InteractiveCard
                    pressable
                    className="group h-full cursor-pointer rounded border border-foreground/10 bg-card2 p-6 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-accent/40 hover:shadow-card-hover"
                  >
                  <Link href={`/projects/${primary.id}`} className="absolute inset-0 z-0 rounded" aria-label={primary.title}>
                    <span className="sr-only">View {primary.title}</span>
                  </Link>
                  {/* pointer-events-none so the schematic is part of the
                      card's click target rather than swallowing it. */}
                  <ProjectGlyph
                    id={primary.id}
                    className="pointer-events-none mb-5 sm:mb-6"
                  />
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 data-vt-title className="font-display text-2xl text-foreground">{primary.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{primary.shortDescription}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {primary.demo && (
                        <a
                          href={primary.demo}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => triggerHaptic()}
                          className="relative z-10 inline-flex items-center gap-1.5 rounded border border-accent/30 bg-accent/10 px-3 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-accent transition hover:bg-accent/20"
                          aria-label={`Live demo of ${primary.title}`}
                        >
                          <ExternalLink className="h-3 w-3" />
                          Live
                        </a>
                      )}
                      <a
                        href={primary.github}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => triggerHaptic()}
                        className="relative z-10 inline-flex h-9 w-9 items-center justify-center rounded border border-border bg-background/70 text-foreground transition hover:border-accent/40"
                        aria-label={`Open ${primary.title} on GitHub`}
                      >
                        <Github className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                  <p className="mt-4 text-pretty font-mono text-[11px] leading-relaxed text-accent">
                    {primary.outcome}
                  </p>
                  {/* The short description and outcome already carry the card on
                      a phone; the long form would stretch every sibling in the
                      deck to match it. */}
                  <p className="mt-4 hidden text-sm text-muted-foreground sm:block">
                    {primary.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {primary.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="border-border/70 bg-background/60 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  </InteractiveCard>
                  </motion.div>
              )}

            {rest.map((project, index) => {
                  return (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      transition={{ duration: 0.4, delay: index * 0.08 }}
                      viewport={{ once: true }}
                      // One beside the lead project, then full rows of the rest.
                      className={index === 0 ? "wide:col-span-5" : SPAN_CLASS[cardSpan(index - 1, rest.length - 1)]}
                    >
                    <InteractiveCard
                      pressable
                      className="group h-full cursor-pointer rounded border border-foreground/10 bg-card2 p-5 shadow-card transition-[border-color,box-shadow] duration-300 hover:border-accent/40 hover:shadow-card-hover"
                    >
                      <Link href={`/projects/${project.id}`} className="absolute inset-0 z-0 rounded" aria-label={project.title}>
                        <span className="sr-only">View {project.title}</span>
                      </Link>
                      {/* Top of the card, matching the featured one above and
                          the /projects grid: the schematic is the hook, so
                          every card leads with it. */}
                      <ProjectGlyph id={project.id} className="pointer-events-none mb-5" />

                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 data-vt-title className="font-display text-xl text-foreground">{project.title}</h4>
                          <p className="mt-2 text-sm text-muted-foreground">{project.shortDescription}</p>
                          {/* text-pretty: these lines are long enough to wrap,
                              and mono at 11px makes a one-word last line
                              obvious. */}
                          <p className="mt-3 text-pretty font-mono text-[11px] leading-relaxed text-accent">
                            {project.outcome}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {project.demo && (
                            <a
                              href={project.demo}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => triggerHaptic()}
                              className="relative z-10 inline-flex items-center gap-1 rounded border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-xs uppercase tracking-[0.2em] text-accent transition hover:bg-accent/20"
                              aria-label={`Live demo of ${project.title}`}
                            >
                              <ExternalLink className="h-3 w-3" />
                              Live
                            </a>
                          )}
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => triggerHaptic()}
                            className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded border border-border bg-background/70 text-foreground transition hover:border-accent/40 sm:h-8 sm:w-8"
                            aria-label={`Open ${project.title} on GitHub`}
                          >
                            <Github className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                      {/* Beside the lead card on a monitor there is room for the longer
                          description, as the lead has. */}
                      {index === 0 ? (
                        <p className="mt-4 hidden text-sm text-muted-foreground 2xl:block">{project.description}</p>
                      ) : null}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="border-border/70 bg-background/60 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </InteractiveCard>
                    </motion.div>
                  )
                })}
          </CardDeck>
        </div>
      </div>
    </section>
  )
}
