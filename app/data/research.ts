// Research registry.
//
// Future-proofing: this is the single source of truth for everything under
// /research. Add a new object to `research` to publish a paper, a study, or
// an extension. Roots are entries with `parentId: null`; extensions point at
// their parent via `parentId`. The hub, sitemap, and structured data all read
// from here, so a new entry needs no UI changes. Entries without an `href`
// stay out of the sitemap and the structured data.

export type ResearchStatus =
  | "in-review"
  | "accepted"
  | "in-progress"
  | "planned"
  | "published"

/** paper: submitted, accepted or published. study: ongoing work with no paper yet. */
export type ResearchKind = "paper" | "study" | "extension"

export interface ResearchMetric {
  value: string
  label: string
}

export interface ResearchEntry {
  /** URL slug under /research and the stable id used for parent links. */
  id: string
  kind: ResearchKind
  /** null for a root paper, otherwise the id of the paper it extends. */
  parentId: string | null
  /** Short name shown as the node label, e.g. "MEMOIR-VLM". */
  shortTitle: string
  /** Full descriptive title. */
  title: string
  /** One or two sentences for the card. */
  summary: string
  /** The finding in one plain sentence, for the home page's Research cards. */
  headline: string
  status: ResearchStatus
  /** Display year or range, e.g. "2026". */
  year: string
  /** Where the work was done / target venue. */
  venue: string
  tags: string[]
  /** Internal route if a detail page exists; null while it is unwritten. */
  href: string | null
  /** Headline numbers shown on the card (optional). */
  metrics?: ResearchMetric[]
  /** Flags throwaway test content so it can be filtered/removed cleanly. */
  placeholder?: boolean
}

export interface StatusMeta {
  label: string
  /** Tailwind classes for the badge. */
  badge: string
}

// One accent for the whole site: settled states (accepted, published) take
// it, open ones stay neutral. No second colour and no pulsing dot.
const SETTLED = "border-accent/40 bg-accent/10 text-accent"
const OPEN = "border-border bg-card text-muted-foreground"

export const STATUS_META: Record<ResearchStatus, StatusMeta> = {
  "in-review": { label: "Submitted · In review", badge: OPEN },
  // Accepted but not yet out: the DOI does not resolve until the journal
  // publishes, so this must not borrow the "published" label. Kept to one
  // word: the badge is shrink-0 and a longer label overflowed a 390px card.
  accepted: { label: "Accepted", badge: SETTLED },
  "in-progress": { label: "In progress", badge: OPEN },
  planned: { label: "Planned", badge: OPEN },
  published: { label: "Published", badge: SETTLED },
}

export const research: ResearchEntry[] = [
  {
    id: "memoir-vlm-alzheimers-vqa",
    kind: "paper",
    parentId: null,
    shortTitle: "MEMOIR-VLM",
    title:
      "A multimodal vision-language model for Alzheimer's disease classification and question answering",
    headline:
      "Diagnoses Alzheimer's from whatever data a patient has, even with a scan missing, and explains each call with similar past cases.",
    summary:
      "A missing-modality-aware encoder over T1 MRI, DTI FA maps, and clinical scores that diagnoses from any available subset, with a retrieval-augmented language layer that surfaces comparable cases. Validated zero-shot on OASIS-3.",
    // Published 1 October 2026, Front. Comput. Neurosci. 20:1902258.
    status: "published",
    year: "2026",
    venue: "Frontiers in Computational Neuroscience",
    tags: ["Multimodal", "ADNI", "OASIS-3", "RAG VQA", "PyTorch"],
    href: "/research/memoir-vlm-alzheimers-vqa",
    // Corrected model only (CDR-SB removed from the inputs). The retracted
    // 0.933 and the unsupported ~70M parameter count must not come back.
    metrics: [
      { value: "2,363", label: "ADNI subjects" },
      { value: "91.3%", label: "CN vs Dem Bal. Acc." },
      { value: "78.7%", label: "OASIS-3 zero-shot" },
    ],
  },
  {
    id: "variational-jepa",
    kind: "paper",
    parentId: null,
    shortTitle: "Variational JEPA",
    title: "Variational JEPA for Dementia Staging From Brain MRI: A Low-Data Advantage",
    // Submitted to IEEE ISBI 2027 (4-page paper #191), Sohail second author.
    // Numbers and wording come from the submitted manuscript only: "generally
    // stronger" at 25% (27 of the 48 intervals excluded zero), not "beats".
    // The earlier "82 pre-training runs" and the anatomical-order follow-up
    // are not in the paper and stay off the site.
    headline:
      "With a quarter of the data, the variational models led in 45 of 48 estimates. With all of it, the standard model pulled ahead.",
    summary:
      "Second-author paper with USC and NIMHANS. A 3D Vision Transformer pre-trained on unlabeled brain MRI with a variational JEPA objective, against a matched deterministic Neuro-JEPA. With 25% of the data the variational models were generally stronger; with all of it the deterministic model led on three of four tasks.",
    status: "in-review",
    year: "2026",
    venue: "IEEE ISBI 2027",
    tags: ["Self-supervised", "3D ViT", "JEPA", "Brain MRI", "PyTorch"],
    // A short page while it is under review (no PDF or citation yet). The
    // href puts it in the sitemap and the /research item list.
    href: "/research/variational-jepa",
    metrics: [
      { value: "16,024", label: "T1 MRI scans" },
      { value: "4", label: "Cohorts" },
      { value: "45 / 48", label: "Low-data estimates in favor" },
    ],
  },
  {
    id: "confidence-cones",
    kind: "paper",
    parentId: null,
    shortTitle: "Confidence Cones",
    title: "How Much Does AI Model Performance Vary with Training Sample Size? A Study of Diagnostic Classifiers, Data Scaling Laws, and Confidence Cones",
    // Submitted to Frontiers in Applied Mathematics and Statistics (manuscript
    // 2054250, received 5 Nov 2026), Sohail second author. Paper numbers only:
    // the earlier "1,225 GPU training runs" and the "Malliavin" label are not
    // in the paper (Malliavin calculus is only background there).
    headline:
      "Retraining the encoder from scratch made the uncertainty band 7.1 to 14.4 times wider than keeping it frozen.",
    summary:
      "Second-author paper. For Alzheimer's classifiers on brain MRI, the uncertainty band around accuracy-versus-training-size was 7 to 14 times wider when the encoder was retrained from scratch than when it was frozen. Pretrained starting weights avoided most of that.",
    status: "in-review",
    year: "2026",
    venue: "Frontiers in Applied Mathematics and Statistics",
    tags: ["Scaling laws", "Uncertainty", "Spectral analysis", "Brain MRI", "ADNI"],
    href: "/research/confidence-cones",
    metrics: [
      { value: "7.1–14.4×", label: "Wider from scratch" },
      { value: "750", label: "Encoder retrainings" },
      { value: "23", label: "Encoders" },
    ],
  },
]

/** Root papers, in registry order. */
export function getResearchRoots(): ResearchEntry[] {
  return research.filter((r) => r.parentId === null)
}

/** Direct extensions of a given paper, in registry order. */
export function getExtensions(parentId: string): ResearchEntry[] {
  return research.filter((r) => r.parentId === parentId)
}
