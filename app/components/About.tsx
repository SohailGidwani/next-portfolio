import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import AboutPortrait from "./AboutPortrait"
import SectionHeading from "./SectionHeading"

export default function About() {
  return (
    <section id="about" className="section-y">
      <div className="container mx-auto px-4">
        <div className="grid min-w-0 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(260px,340px)] lg:items-start lg:gap-14 xl:grid-cols-[minmax(0,1fr)_minmax(280px,380px)] wide:grid-cols-[minmax(0,1fr)_320px] wide:items-center wide:gap-16">
          <div className="max-w-3xl space-y-6 wide:max-w-none">
            <SectionHeading>About</SectionHeading>
            <div className="space-y-4 wide:grid wide:grid-cols-2 wide:gap-10 wide:space-y-0 text-base leading-relaxed text-muted-foreground">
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
          <AboutPortrait />
        </div>
      </div>
    </section>
  )
}
