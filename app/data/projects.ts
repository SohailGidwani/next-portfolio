import portage from "@/public/images/portage/portal-01-dashboard.png"
import footnote from "@/public/images/footnote/glasses-light.png"
import knowledgeHub from "@/public/images/KnowledgeHub_5.png"
import imagecaption from "@/public/images/BE-Project.jpg"
import blogsite from "@/public/images/BlogSite.jpg"
import techupdates from "@/public/images/Tech Updates.png"
import cotfaithfulness from "@/public/images/cot_faithfulness.jpeg"
import loopedTransformer from "@/public/images/looped-transformer/poster.png"
import type { StaticImageData } from "next/image"

export interface ProjectData {
  id: string
  title: string
  kind: string
  shortDescription: string
  description: string
  outcome: string
  /** Hero art on the project's own detail page. Cards use ProjectGlyph. */
  image: StaticImageData
  tags: string[]
  github: string
  demo?: string
  deepDive?: string
  /** Shown in the home-page Projects section (all projects appear on /projects). */
  featured: boolean
}

export const projects: ProjectData[] = [
  {
    id: "portage",
    title: "Portage",
    kind: "Agentic AI",
    shortDescription: "An autonomous agent that migrates Flask apps to FastAPI and proves it with the repo's own tests.",
    description:
      "It plans the new modules a migration needs, checks each change in a sandbox with no network, and picks up from a Postgres checkpoint if the worker dies mid-run.",
    outcome: "Tested on repos it had never seen, not just its own · limits published",
    image: portage,
    tags: ["LangGraph", "FastAPI", "Postgres", "Docker", "MCP", "Agents"],
    github: "https://github.com/SohailGidwani/Portage",
    deepDive: "/projects/portage/deep-dive",
    // Uncomment once the compose stack is hosted (Phase 8). This renders the
    // "Live" chip on the home page and /projects cards.
    // demo: "https://YOUR_PORTAGE_DEMO_URL",
    featured: true,
  },
  {
    id: "footnote",
    title: "Footnote",
    kind: "Wearable AI",
    shortDescription: "A smart-glasses app that explains company jargon during meetings, so you don't have to interrupt.",
    description:
      "Built at LA Hacks with Kartik. The G2 glasses show what a word means and who to ask, one press saves a question, and the follow-up emails only go out once you approve them.",
    outcome: "Built at LA Hacks 2026 · tested on real Even G2 glasses",
    image: footnote,
    tags: ["TypeScript", "FastAPI", "Even G2", "ElevenLabs", "Fetch.ai"],
    github: "https://github.com/SohailGidwani/Footnote",
    featured: false,
  },
  {
    id: "looped-transformer",
    title: "Looped Transformer Study",
    kind: "ML Research",
    shortDescription: "Can a neural network learn how long to think? We asked a looped Transformer, and it memorized instead.",
    description:
      "A CSCI 566 group project I led at USC. Matched graph puzzles under two rules, one that can be regrouped and one that can't. The model fit its training puzzles but not new ones, so we ran controlled experiments to find where it broke.",
    // What we did, not raw accuracy: a card reader takes "21% on new puzzles" as "doesn't work".
    outcome: "Led a team of four · 13 experiments to find where it broke",
    image: loopedTransformer,
    tags: ["PyTorch", "Transformers", "scikit-learn", "Research"],
    github: "https://github.com/SohailGidwani/CSCI-566-Project",
    featured: true,
  },
  {
    id: "knowledge-hub",
    title: "Knowledge Hub",
    kind: "Applied AI",
    shortDescription: "Upload notes, search them semantically, ask questions with RAG.",
    description:
      "Flask + Postgres app with pgvector that does OCR on handwritten notes and uses Ollama to answer questions over my course docs. Built it because I was tired of digging through PDFs.",
    outcome: "Local-first OCR · hybrid retrieval · cited RAG answers",
    image: knowledgeHub,
    tags: ["Flask", "pgvector", "RAG", "OCR"],
    github: "https://github.com/SohailGidwani/knowledge_hub",
    deepDive: "/projects/knowledge-hub/deep-dive",
    featured: true,
  },
  {
    id: "cot-faithfulness",
    title: "CoT Faithfulness Analysis",
    kind: "AI Research",
    shortDescription: "Do LLMs actually use their chain-of-thought, or is it just decoration?",
    description:
      "CSCI-544 course project at USC. Four experiments probing whether CoT reasoning in Llama 3.2 and Qwen 2.5 causally drives answers or is post-hoc rationalization, across math and science benchmarks.",
    outcome: "~15,000 deterministic queries · 500 benchmark samples · 4 experiments",
    image: cotfaithfulness,
    tags: ["Python", "LLM", "Ollama", "NLP", "Research"],
    github: "https://github.com/SohailGidwani/cot_faithfulness",
    featured: true,
  },
  {
    id: "image-captioning",
    title: "Image Captioning",
    kind: "Computer Vision",
    shortDescription: "Give it an image, get a caption using CNN features and learned sequence decoders.",
    description:
      "CNN/VGG-16 extracts image features, then LSTM and Transformer decoders generate captions. Wrapped in Streamlit so the complete inference pipeline can be tried from a browser.",
    outcome: "Compared LSTM and Transformer decoders in an end-to-end Streamlit pipeline",
    image: imagecaption,
    tags: ["TensorFlow", "CNN", "Transformer"],
    github: "https://github.com/SohailGidwani/Image-Caption",
    featured: true,
  },
  {
    id: "scribeglobe",
    title: "ScribeGlobe",
    kind: "Full-Stack",
    shortDescription: "A Medium clone built on Cloudflare Workers. Serverless all the way.",
    description:
      "React + Vite frontend, Hono APIs running on Cloudflare Workers, Postgres for storage. Basically, I wanted to understand edge computing so I built a whole blogging platform.",
    outcome: "React client · Hono API · Cloudflare Workers edge deployment",
    image: blogsite,
    tags: ["React", "Hono", "PostgreSQL"],
    github: "https://github.com/SohailGidwani/0---100-FullStack/tree/main/Week%2012/medium",
    featured: false,
  },
  {
    id: "tech-updates",
    title: "Tech Updates",
    kind: "Applied AI",
    shortDescription: "Scrapes tech news, an LLM sorts it, Qdrant makes it searchable.",
    description:
      "Personal tech news aggregator I built so I would stop opening five tabs every morning. A Flask backend scrapes Medium, YC-related feeds, and Crunchbase, Azure OpenAI categorizes the articles, and embeddings in Qdrant power semantic search. React + Vite serves the feed.",
    outcome: "Multi-source ingestion · LLM categorization · Qdrant semantic search",
    image: techupdates,
    tags: ["Flask", "Azure OpenAI", "Qdrant", "React"],
    github: "https://github.com/SohailGidwani/Project-TechUpdates",
    featured: false,
  },
]
