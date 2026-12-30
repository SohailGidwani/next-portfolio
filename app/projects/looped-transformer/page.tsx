import Image from "next/image"
import { Badge } from "@/app/components/ui/badge"
import ProjectNav from "@/app/components/ProjectNav"
import ProjectDetailStructuredData from "@/app/components/ProjectDetailStructuredData"
import ProjectImageLightbox, { ProjectImageTrigger } from "@/app/components/ProjectImageLightbox"
import ProjectActions from "@/app/projects/components/ProjectActions"
import ProjectSectionLabel from "@/app/projects/components/ProjectSectionLabel"
import SectionTOC from "@/app/components/SectionTOC"
import MobileChapterNav from "@/app/components/MobileChapterNav"
import PuzzleFigure from "./components/PuzzleFigure"
import LoopGrid from "./components/LoopGrid"
import NarrowingFigure from "./components/NarrowingFigure"
import poster from "@/public/images/looped-transformer/poster.png"

// Kept short on purpose: the figures carry the project and the text labels
// them. The user's budget for this page is 450 to 700 visible words.
const tocItems = [
  { id: "section-01", n: "01", label: "The question" },
  { id: "section-02", n: "02", label: "What happened" },
  { id: "section-03", n: "03", label: "Where it broke" },
  { id: "section-04", n: "04", label: "Keeping it honest" },
  { id: "section-05", n: "05", label: "My part" },
]

const project = {
  title: "Can a Neural Network Learn How Long to Think?",
  description:
    "A looped Transformer reuses one layer, so it could spend more loops on harder puzzles. We asked whether it learns to. It memorized its training puzzles instead, so we ran experiments to find where it broke.",
  tags: ["PyTorch", "scikit-learn", "NetworkX", "Matplotlib", "GitHub Actions"],
  github: "https://github.com/SohailGidwani/CSCI-566-Project",
  // Pinned to the commit that froze the submitted report, so the link can't drift.
  report:
    "https://github.com/SohailGidwani/CSCI-566-Project/blob/f6b2d4d95af60a97cf78b059ef107a301183b5f6/report/final/CSCI566_Final_Report_Group46.pdf",
}

const images = [
  {
    src: poster,
    alt: "The CSCI 566 poster: Can a neural network learn how long to think? Not yet: it fit the training graphs but never learned the task.",
    caption: "The poster we presented on November 30",
  },
]

const honest = [
  "Every run had its pass or fail rule written down before it started.",
  "A leakage check caught the input giving away one-edge puzzles, so we report those separately.",
  "The longest paths, 7 to 12 edges, were held back for the final test and never opened.",
  "Every number in the report is generated from a logged run file.",
]

export default function LoopedTransformerPage() {
  return (
    <>
      <ProjectDetailStructuredData
        title={project.title}
        description={project.description}
        slug="looped-transformer"
        image="/images/looped-transformer/poster.png"
        keywords={project.tags}
        github={project.github}
        dateCreated="2026-10-20"
        projectType="research"
      />
      <ProjectImageLightbox images={images}>
        <div className="min-h-screen overflow-x-clip bg-background text-foreground">
          <ProjectNav />
          {/* Chapter wayfinding: the rail above 1200px, the pill below it. */}
          <SectionTOC items={tocItems} />
          <MobileChapterNav items={tocItems} />

          {/* Header */}
          <div className="border-b border-border bg-card/40 py-16 sm:py-20">
            <div className="container mx-auto">
              <div data-doc-head className="max-w-3xl">
                <h1
                  data-vt-title-target
                  className="font-display mb-5 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl"
                >
                  {project.title}
                </h1>

                {/* Both rules, never one: 99.0% / 97.8% training and 21.0% / 18.3% held out,
                    against 17.3% / 17.0% for always answering the most common class. */}
                <div className="mb-4 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                  <div className="border-l-2 border-accent pl-4">
                    <p className="font-mono text-2xl font-medium text-foreground">98–99%</p>
                    <p className="mt-1 text-sm leading-snug text-muted-foreground">Of training puzzles right, under both rules</p>
                  </div>
                  <div className="border-l-2 border-border pl-4">
                    <p className="font-mono text-2xl font-medium text-foreground">18–21%</p>
                    <p className="mt-1 text-sm leading-snug text-muted-foreground">Of new ones. Guessing the most common answer gets 17%</p>
                  </div>
                  <div className="border-l-2 border-border pl-4">
                    <p className="font-mono text-2xl font-medium text-foreground">13</p>
                    <p className="mt-1 text-sm leading-snug text-muted-foreground">Experiments to find where it broke</p>
                  </div>
                </div>
                <p className="mb-6 font-mono text-xs uppercase tracking-[0.15em] text-accent">
                  CSCI 566 Deep Learning · USC · Fall 2026 · team of four
                </p>

                <p className="mb-8 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {project.description}
                </p>
                <ProjectActions
                  github={project.github}
                  links={[{ href: project.report, label: "Final report (PDF)", icon: "file" }]}
                  className="mb-8"
                />
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="font-mono text-xs uppercase tracking-[0.1em]">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="py-16 sm:py-20">
            <div className="container mx-auto">
              <div data-doc className="max-w-3xl space-y-16">

                <section>
                  <ProjectSectionLabel n="01" label="The question" id="section-01" />
                  <p className="mb-6 text-base leading-relaxed text-muted-foreground">
                    Each puzzle is a graph with exactly one path from s to t. The answer comes from combining the labels
                    on that path, under one of two rules. S3 can be regrouped and worked out in parallel. The Latin
                    square can&apos;t be regrouped without changing the answer.
                  </p>
                  <PuzzleFigure />
                </section>

                <section>
                  <ProjectSectionLabel n="02" label="What happened" id="section-02" />
                  <p className="mb-6 text-base leading-relaxed text-muted-foreground">
                    The plan was to train a solver to 90% on new puzzles, then teach it when to stop. It never got
                    there. It learned the training puzzles, not the task.
                  </p>
                  <LoopGrid />
                  <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                    One random seed. The stopping part was never trained, so the question is still open.
                  </p>
                </section>

                <section>
                  <ProjectSectionLabel n="03" label="Where it broke" id="section-03" />
                  <p className="mb-6 text-base leading-relaxed text-muted-foreground">We changed one thing at a time.</p>
                  <NarrowingFigure />
                </section>

                <section>
                  <ProjectSectionLabel n="04" label="Keeping it honest" id="section-04" />
                  <ul className="space-y-3">
                    {honest.map((line) => (
                      <li key={line} className="flex items-start gap-3 text-base leading-relaxed text-muted-foreground">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-accent" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <ProjectSectionLabel n="05" label="My part" id="section-05" />
                  <p className="text-base leading-relaxed text-muted-foreground">
                    I led the project. I designed the model, ran every training job on my M4 Pro, and designed the
                    experiments that narrowed down the failure. I also merged every pull request and put together the
                    reports and the poster.
                  </p>
                  <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                    Manaswi Kalyan built the puzzle generator, Aditya Raj Vepamaninti the leakage checks and evaluation,
                    and Tyler Davis the run tooling and CI.
                  </p>
                  <figure className="mt-6 overflow-hidden rounded border border-border bg-card">
                    <ProjectImageTrigger
                      index={0}
                      label={`Expand ${images[0].alt}`}
                      className="relative block aspect-[8/5] w-full cursor-zoom-in overflow-hidden text-left"
                    >
                      <Image
                        src={poster}
                        alt={images[0].alt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 768px"
                      />
                    </ProjectImageTrigger>
                    <figcaption className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
                      {images[0].caption}
                    </figcaption>
                  </figure>
                </section>

              </div>
            </div>
          </div>
        </div>
      </ProjectImageLightbox>
    </>
  )
}
