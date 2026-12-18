import type { ComponentType } from "react"
import JepaFlow from "./JepaFlow"
import MemoirFusion from "./MemoirFusion"
import ConeWidths from "./ConeWidths"

// A small explainer drawn on an entry's card, for work whose idea is easier
// to see than to read. Shared by the /research hub and the home page's
// Research section; each replays when a mouse moves onto its card.
export const CARD_VISUALS: Record<string, ComponentType<{ replay: number }>> = {
  "memoir-vlm-alzheimers-vqa": MemoirFusion,
  "variational-jepa": JepaFlow,
  "confidence-cones": ConeWidths,
}
