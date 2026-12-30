import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import BreadcrumbStructuredData from "@/app/components/BreadcrumbStructuredData"
import SectionTOC from "@/app/components/SectionTOC"
import MobileChapterNav from "@/app/components/MobileChapterNav"
import PageNav from "@/app/components/PageNav"
import MobileSection from "@/app/components/MobileSection"
import DiagramLightbox from "@/app/components/DiagramLightbox"
import DataTable from "@/app/research/components/DataTable"
import IsItReal from "./components/IsItReal"
import Findings from "./components/Findings"
import MethodDiagram from "./components/MethodDiagram"
import { DATA, ENCODERS, POOL_CORRECTION, RETRAININGS, WIDER } from "./data"
import { ORCID_URL } from "@/app/data/profiles"

// Submitted to Frontiers in Applied Mathematics and Statistics and under
// review, so there is no PDF, citation or ScholarlyArticle data here yet.
// Every number comes from the submitted manuscript (no run total: the paper
// states none). Research pages use the MEMOIR page's chapter layout and stay
// under about 900 words.
const tocItems = [
  { id: "section-01", n: "01", label: "The question" },
  { id: "section-02", n: "02", label: "Data and method" },
  { id: "section-03", n: "03", label: "What we found" },
  { id: "section-04", n: "04", label: "For study design" },
  { id: "section-05", n: "05", label: "How we checked" },
  { id: "section-06", n: "06", label: "Limits" },
  { id: "section-07", n: "07", label: "My part" },
]

// Section 6 of the paper, "Consequences for Study Design".
const design = [
  { lead: "Don't plan a from-scratch study with frozen error bars.", rest: " They understate the spread about 7 to 14 times, most at small sample sizes." },
  { lead: "Don't assume error bars shrink like 1/√N.", rest: " From scratch they shrink more slowly, so a standard power calculation can ask for too few scans." },
  { lead: "Start from pretrained weights when you can.", rest: " It brought the band back toward the frozen one and also raised the average score." },
  { lead: "Average over training seeds for unstable architectures.", rest: " That part of the spread doesn't shrink with more data." },
]

const checks = [
  "Every draw followed a fixed epoch schedule set by its training size, with no checkpoint picked on a shared validation set.",
  "Frozen and from-scratch widths were compared with a paired test at each training size.",
  "Intervals resample whole draw families, since nested samples share subjects.",
  `Widths were corrected for drawing from a finite pool (${POOL_CORRECTION.upTo200[0]}–${POOL_CORRECTION.upTo200[1]}% up to 200 subjects, ${POOL_CORRECTION.at800}% at 800). The correction cancels in every ratio, so no conclusion depends on it.`,
  "Training randomness was measured with 15 seeds. A first try with 5 seeds ranked the architectures differently, so it wasn't enough.",
]

const limits = [
  "The from-scratch analysis covers three architectures, one cohort and one task.",
  "Whether the from-scratch power law holds in other cohorts and tasks is untested.",
  "Theory predicted the other effective rank, so why the frozen band follows this one is still open.",
]

const fmt = (n: number) => n.toLocaleString("en-US")

function Stat({ value, label, primary }: { value: string; label: string; primary?: boolean }) {
  return (
    <div className={`border-l-2 ${primary ? "border-accent" : "border-border"} pl-4`}>
      <p className="font-mono text-2xl font-medium text-foreground">{value}</p>
      <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">{label}</p>
    </div>
  )
}

function Bullets({ items, muted }: { items: readonly (string | { lead: string; rest: string })[]; muted?: boolean }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={typeof item === "string" ? item : item.lead}
          className="flex items-start gap-3 text-base leading-relaxed text-muted-foreground"
        >
          <span className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-[1px] ${muted ? "bg-border" : "bg-accent"}`} />
          {typeof item === "string" ? (
            item
          ) : (
            <span>
              <span className="text-foreground">{item.lead}</span>
              {item.rest}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

export default function ConfidenceConesPage() {
  return (
    <>
      <BreadcrumbStructuredData
        id="research-breadcrumb"
        items={[{ name: "Confidence Cones", item: "/research/confidence-cones" }]}
      />

      <div className="min-h-screen overflow-x-clip bg-background text-foreground">
        <PageNav
          progress
          items={[
            { label: "Portfolio", icon: "home", href: "/#experience" },
            { label: "Research", icon: "research", href: "/research" },
          ]}
        />
        <SectionTOC items={tocItems} />
        <MobileChapterNav items={tocItems} />

        {/* Header */}
        <div className="border-b border-border bg-card/40 py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <div data-doc-head className="max-w-3xl">
              <h1 className="font-display mb-4 text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                How much does AI model performance vary with training sample size?
              </h1>
              <p className="mb-4 max-w-2xl text-base leading-snug text-muted-foreground sm:text-lg">
                A study of diagnostic classifiers, data scaling laws, and confidence cones
              </p>

              <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
                Tamoghna Chattopadhyay, <span className="text-foreground">Sohail H. Gidwani</span>
                <a
                  href={ORCID_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Sohail Gidwani on ORCID (opens in a new tab)"
                  className="ml-1 inline-flex align-[-2px] opacity-90 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- ORCID's own iD mark, a 2 KB SVG */}
                  <img src="/brand/orcid-id.svg" alt="" width={14} height={14} className="h-3.5 w-3.5" />
                </a>
                , Kartik Shelar, Sophia I. Thomopoulos and Paul M. Thompson
              </p>

              <p className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  <span className="h-1.5 w-1.5 bg-muted-foreground" aria-hidden />
                  Submitted · under review
                </span>
                <span aria-hidden className="hidden sm:inline">·</span>
                <span>Frontiers in Applied Mathematics and Statistics</span>
              </p>

              <div className="mb-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                <Stat value={`${WIDER.low}–${WIDER.high}×`} label="Wider when retrained from scratch" primary />
                <Stat value={RETRAININGS.toLocaleString("en-US")} label="Encoder retrainings" />
                <Stat value="23" label="Encoders compared" />
              </div>

              <p className="mb-8 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Model comparisons usually report one score per training size, often without error bars. For
                Alzheimer&apos;s classifiers on brain MRI, we measured how wide those error bars really are and how
                fast they shrink with more data.
              </p>

              <div className="flex flex-wrap gap-2 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
                {["Scaling laws", "Uncertainty", "Spectral analysis", "3D ViT", "ADNI", "NACC"].map((t) => (
                  <span key={t} className="rounded-[3px] border border-border bg-background/60 px-2 py-0.5">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <div data-doc className="max-w-3xl space-y-20">
              <MobileSection n="01" label="The question" id="section-01" alwaysOpen>
                <div className="mb-6 space-y-4 text-base leading-relaxed text-muted-foreground">
                  <p>
                    Train a model on 200 scans and it gets some score. Train it on a different 200 scans and the score
                    moves. That spread is the error bar on the result, and it shrinks as the training set grows. Drawn
                    along a data-scaling curve, it forms a cone around the average.
                  </p>
                  <p>
                    Most papers report only the average, but whether one model really beats another depends on the
                    width of that cone. We measured it in two common setups: a pretrained encoder kept frozen, with
                    only a small classifier on top refit for each sample, and an encoder retrained from scratch on
                    every sample.
                  </p>
                </div>
                <IsItReal />
              </MobileSection>

              <MobileSection
                n="02"
                label="Data and method"
                id="section-02"
                summary="Alzheimer's versus controls on brain MRI. Every draw of subjects was trained both ways and scored on the same test set."
                lead={
                  <p className="mb-6 text-base leading-relaxed text-muted-foreground">
                    Every experiment tells Alzheimer&apos;s disease apart from cognitively normal controls on T1 brain
                    MRI. Training sets were drawn from {fmt(DATA.adni.scans)} ADNI scans and scored on one fixed
                    test set that shares no subjects with them. NACC, from about {DATA.nacc.centers} US research
                    centers, was the independent check.
                  </p>
                }
                figure={
                  <DiagramLightbox title="One draw, two ways to train">
                    <MethodDiagram />
                  </DiagramLightbox>
                }
              >
                <div className="mt-6 space-y-6">
                  <DataTable
                    label="Datasets · Section 3.1"
                    columns={[
                      { label: "Dataset" },
                      { label: "Scans", numeric: true },
                      { label: "AD / dementia", numeric: true },
                      { label: "Controls", numeric: true },
                    ]}
                    rows={[
                      [
                        <>
                          ADNI <span className="text-muted-foreground">· training pool</span>
                        </>,
                        fmt(DATA.adni.scans),
                        fmt(DATA.adni.ad),
                        fmt(DATA.adni.cn),
                      ],
                      [
                        <>
                          NACC <span className="text-muted-foreground">· external check</span>
                        </>,
                        fmt(DATA.nacc.scans),
                        fmt(DATA.nacc.dementia),
                        fmt(DATA.nacc.cn),
                      ],
                    ]}
                    note={`NACC was split by subject into ${fmt(DATA.nacc.train)} training and ${fmt(DATA.nacc.test)} test scans. ADNI's balanced sample size is ${fmt(DATA.adni.balanced)}, the harmonic mean of its two classes.`}
                  />
                  <DataTable
                    label={`Encoders · ${ENCODERS.reduce((n, e) => n + e.count, 0)} in all`}
                    columns={[{ label: "Encoder" }, { label: "Count", numeric: true }, { label: "Role" }]}
                    rows={ENCODERS.map((e) => [e.names, e.count, e.role])}
                  />
                </div>
              </MobileSection>

              <MobileSection
                n="03"
                label="What we found"
                id="section-03"
                summary="Five results, one tab each, every chart drawn from a number the paper states."
                lead={
                  <p className="mb-6 text-base leading-relaxed text-muted-foreground">
                    We trained three vision transformers 50 times at each of five training sizes, from 50 to 800
                    subjects: {RETRAININGS} retrainings in all. Then we compared the spread of their scores.
                  </p>
                }
                figure={<Findings />}
              />

              <MobileSection
                n="04"
                label="For study design"
                id="section-04"
                summary="Frozen error bars mislead a from-scratch study, more data helps slowly, and pretrained weights help most."
              >
                <Bullets items={design} />
              </MobileSection>

              <MobileSection
                n="05"
                label="How we checked"
                id="section-05"
                summary="A fixed training budget, intervals over whole draw families, and the corrections reported openly."
              >
                <Bullets items={checks} />
              </MobileSection>

              <MobileSection n="06" label="Limits" id="section-06" alwaysOpen>
                <Bullets items={limits} muted />
              </MobileSection>

              <MobileSection n="07" label="My part" id="section-07" alwaysOpen>
                <p className="text-base leading-relaxed text-muted-foreground">
                  I worked on the analysis, wrote and checked the experiment code, and made the figures. Tamoghna
                  Chattopadhyay led the paper, in Paul Thompson&apos;s lab at USC, with Kartik Shelar and Sophia
                  Thomopoulos.
                </p>
              </MobileSection>

              <section className="rounded border border-border bg-card/40 p-6 sm:p-8">
                <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                  {[
                    ["Status", "Submitted · under review"],
                    ["Journal", "Frontiers in Applied Mathematics and Statistics"],
                    ["Author", "Second of five"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{label}</dt>
                      <dd className="mt-1 text-sm text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
                <Link href="/research" className="btn-secondary mt-6">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                  Back to research
                </Link>
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
