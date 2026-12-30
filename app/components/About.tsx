import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import AboutPortrait from "./AboutPortrait"
import SectionHeading from "./SectionHeading"

// From the /about story: the person, not the resume, which the sections above
// already cover. Wide screens only, where two paragraphs beside a portrait
// left most of the row empty.
const FACTS = [
  { label: "First computer", text: "My dad's, at his office, for the games" },
  { label: "Why AI", text: "Iron Man. I wanted to know if JARVIS was a person or just code" },
  { label: "Home", text: "Mumbai, then Los Angeles" },
  { label: "Keep replaying", text: "God of War, The Last of Us, Ghost of Tsushima" },
  { label: "Off screen", text: "Swimming, coffee, sunsets at Santa Monica" },
]

export default function About() {
  return (
    <section id="about" className="section-y">
      <div className="container mx-auto px-4">
        <div className="grid min-w-0 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(260px,340px)] lg:items-start lg:gap-14 wide:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_300px] wide:gap-14">
          <div className="max-w-3xl space-y-6 wide:max-w-none">
            <SectionHeading>About</SectionHeading>
            <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
              <p>
                I&apos;m an <strong className="font-semibold text-foreground">AI/ML engineer</strong> who likes owning the whole path from an uncertain idea to a system people can inspect and use. My work spans agentic tooling, multimodal research, retrieval systems, and the product surfaces around them.
              </p>
              <p>
                I&apos;m currently pursuing an M.S. in Computer Science at USC while working on medical-AI research at Keck. Before that, I shipped internal AI products at IIFL and helped build an agent platform at Insaito.
              </p>
            </div>
            <Link
              href="/about"
              className="btn-secondary"
            >
              Want to know more about me?
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <dl className="hidden self-stretch border-t border-border wide:flex wide:flex-col">
            {FACTS.map((fact) => (
              <div key={fact.label} className="flex flex-1 flex-col justify-center gap-1 border-b border-border py-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{fact.label}</dt>
                <dd className="text-base text-foreground">{fact.text}</dd>
              </div>
            ))}
          </dl>
          <AboutPortrait />
        </div>
      </div>
    </section>
  )
}
