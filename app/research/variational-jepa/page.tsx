import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import BreadcrumbStructuredData from "@/app/components/BreadcrumbStructuredData"
import SectionTOC from "@/app/components/SectionTOC"
import MobileChapterNav from "@/app/components/MobileChapterNav"
import PageNav from "@/app/components/PageNav"
import MobileSection from "@/app/components/MobileSection"
import DiagramLightbox from "@/app/components/DiagramLightbox"
import DataTable from "@/app/research/components/DataTable"
import CrossoverChart from "./components/CrossoverChart"
import MethodDiagram from "./components/MethodDiagram"
import JepaLearns from "./components/JepaLearns"
import { COHORTS, SPLIT, SUBJECTS, TEST_SETS, UNDIAGNOSED } from "./data"
import { ORCID_URL } from "@/app/data/profiles"

// Submitted to IEEE ISBI 2027 and under review, so there is no PDF, citation
// or ScholarlyArticle data here yet: add them once the paper is accepted.
// Every number and claim comes from the submitted manuscript. Research pages
// use the MEMOIR page's chapter layout and stay under about 900 words.
const tocItems = [
  { id: "section-01", n: "01", label: "The question" },
  { id: "section-02", n: "02", label: "Data and method" },
  { id: "section-03", n: "03", label: "The crossover" },
  { id: "section-04", n: "04", label: "What else we found" },
  { id: "section-05", n: "05", label: "How we checked" },
  { id: "section-06", n: "06", label: "Limits" },
  { id: "section-07", n: "07", label: "My part" },
]

const found = [
  { lead: "Predicting embeddings beat rebuilding voxels,", rest: " in both pre-training runs." },
  {
    lead: "The KL term helped staging only.",
    rest: " It lifted 3-class AUC by about 0.02 in both runs, with no consistent effect on the binary task or brain age.",
  },
  {
    lead: "Posterior variance flagged a cohort, not uncertainty.",
    rest: " It picked out the NIMHANS scans, but that tracked where they came from.",
  },
  {
    lead: "Fine-tuning closed the gap.",
    rest: " After full fine-tuning, the two objectives scored about the same on the two tasks tested.",
  },
]

const checks = [
  "The standard model was trained alongside, not downloaded, so only the objective differed.",
  "Intervals come from 2,000 bootstrap draws over people, not scans, so one person's scans always stay together.",
  "Every comparison was repeated with a second pre-training seed, more subject draws and a new evaluation split.",
]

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

const fmt = (n: number) => n.toLocaleString("en-US")
const totalScans = COHORTS.reduce((sum, c) => sum + c.scans, 0)

const limits = [
  "One architecture and one kind of MRI.",
  "Most test scans had been seen, without labels, during pre-training, so the test is not fully unseen.",
  "Three data sizes can't say exactly where the crossover happens.",
]

function Stat({ value, label, primary }: { value: string; label: string; primary?: boolean }) {
  return (
    <div className={`border-l-2 ${primary ? "border-accent" : "border-border"} pl-4`}>
      <p className="font-mono text-2xl font-medium text-foreground">{value}</p>
      <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">{label}</p>
    </div>
  )
}

export default function VariationalJepaPage() {
  return (
    <>
      <BreadcrumbStructuredData
        id="research-breadcrumb"
        items={[{ name: "Variational JEPA", item: "/research/variational-jepa" }]}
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
                Variational JEPA for dementia staging from brain MRI: a low-data advantage
              </h1>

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
                , Sophia I. Thomopoulos, Himanshu Joshi, Ganesan Venkatasubramanian, John P. John and Paul M.
                Thompson
              </p>

              <p className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  <span className="h-1.5 w-1.5 bg-muted-foreground" aria-hidden />
                  Submitted · under review
                </span>
                <span aria-hidden className="hidden sm:inline">·</span>
                <span>IEEE ISBI 2027</span>
              </p>

              <div className="mb-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                <Stat value="16,024" label="T1 brain MRI scans" primary />
                <Stat value="4" label="Cohorts, USA and India" />
                <Stat value="45 / 48" label="Low-data estimates in favor" />
              </div>

              <p className="mb-8 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                We pre-trained a 3D Vision Transformer on unlabeled brain scans two ways: the standard Neuro-JEPA
                objective, and a variational one that adds a KL term. With a quarter of the data, the variational
                models were generally stronger. With all of it, the standard one pulled ahead.
              </p>

              <div className="flex flex-wrap gap-2 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
                {["PyTorch", "3D ViT", "JEPA", "Self-supervised", "ADNI", "NACC", "OASIS-3", "NIMHANS"].map((t) => (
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
                <p className="mb-6 text-base leading-relaxed text-muted-foreground">
                  A JEPA learns from unlabeled scans by hiding part of an image and predicting what it looks like in
                  embedding space, not pixel by pixel. The risk is collapse: the model can cut its loss by making every
                  scan look alike. A variational JEPA adds a KL term that guards against that. We asked when it
                  actually helps.
                </p>
                <JepaLearns />
              </MobileSection>

              <MobileSection
                n="02"
                label="Data and method"
                id="section-02"
                summary="16,024 brain scans from four cohorts, and three models that differ only in how they are trained."
                lead={
                  <p className="mb-6 text-base leading-relaxed text-muted-foreground">
                    We used {totalScans.toLocaleString("en-US")} T1-weighted brain scans from{" "}
                    {SUBJECTS.toLocaleString("en-US")} people in four cohorts, three in the USA and one in India. Every
                    scan went through the same preprocessing. Pre-training used {SPLIT.train.toLocaleString("en-US")}{" "}
                    of them, with {SPLIT.validation.toLocaleString("en-US")} for validation and{" "}
                    {SPLIT.test.toLocaleString("en-US")} held out.
                  </p>
                }
                figure={
                  <DiagramLightbox title="How the three models were compared">
                    <MethodDiagram />
                  </DiagramLightbox>
                }
              >
                <div className="mt-6 space-y-6">
                  <DataTable
                    label="Scans by cohort · Table 1"
                    columns={[
                      { label: "Cohort" },
                      { label: "Scans", numeric: true },
                      { label: "CN", numeric: true },
                      { label: "MCI", numeric: true },
                      { label: "Dementia", numeric: true },
                      { label: "Mean age", numeric: true, wide: true },
                    ]}
                    rows={COHORTS.map((c) => [
                      <>
                        {c.name} <span className="text-muted-foreground">· {c.place}</span>
                      </>,
                      fmt(c.scans),
                      fmt(c.cn),
                      fmt(c.mci),
                      fmt(c.dementia),
                      c.age.toFixed(1),
                    ])}
                    total={["Total", fmt(totalScans), "", "", "", ""]}
                    note={`Diagnosis counts leave out ${UNDIAGNOSED.ADNI} ADNI and ${UNDIAGNOSED["OASIS-3"]} OASIS-3 scans with no recorded diagnosis.`}
                  />
                  <p className="text-base leading-relaxed text-muted-foreground">
                    Each trained encoder was then frozen and scored with a simple logistic or ridge probe, next to an
                    untrained copy of the same network. The test sets held {fmt(TEST_SETS.staging)} scans for staging,{" "}
                    {fmt(TEST_SETS.binary)} for CN vs dementia and {fmt(TEST_SETS.age)} for brain age.
                  </p>
                </div>
              </MobileSection>

              {/* Always open: this is the result the page exists for. */}
              <MobileSection n="03" label="The crossover" id="section-03" alwaysOpen>
                <p className="mb-6 text-base leading-relaxed text-muted-foreground">
                  More data helped the standard model far more than the variational ones. Pick a task and a
                  pre-training run to see each model at 25% and 100% of the data.
                </p>
                <CrossoverChart />
                <div className="mt-6 rounded border border-accent/30 bg-accent/5 p-5">
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">Takeaway</p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground">
                    The variational objective is worth it when unlabeled scans are scarce and the features stay
                    frozen. With more data, the standard objective wins. The crossover moved between tasks and runs, so treat it as a
                    data regime, not a fixed number of scans.
                  </p>
                </div>
              </MobileSection>

              <MobileSection
                n="04"
                label="What else we found"
                id="section-04"
                summary="Embeddings beat voxels, the KL term helped staging only, and fine-tuning closed the gap."
              >
                <Bullets items={found} />
              </MobileSection>

              <MobileSection
                n="05"
                label="How we checked"
                id="section-05"
                summary="A baseline trained side by side, intervals over people, and every result repeated."
              >
                <Bullets items={checks} />
              </MobileSection>

              <MobileSection n="06" label="Limits" id="section-06" alwaysOpen>
                <Bullets items={limits} muted />
              </MobileSection>

              <MobileSection n="07" label="My part" id="section-07" alwaysOpen>
                <p className="text-base leading-relaxed text-muted-foreground">
                  I built the self-supervised 3D Vision Transformer pipeline in PyTorch and ran the pre-training
                  experiments. Tamoghna Chattopadhyay led the paper, in Paul Thompson&apos;s lab at USC, with
                  collaborators at NIMHANS.
                </p>
              </MobileSection>

              <section className="rounded border border-border bg-card/40 p-6 sm:p-8">
                <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                  {[
                    ["Status", "Submitted · under review"],
                    ["Venue", "IEEE ISBI 2027"],
                    ["Author", "Second of seven"],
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
