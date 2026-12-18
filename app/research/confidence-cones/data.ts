/**
 * Numbers from the manuscript submitted to Frontiers in Applied Mathematics
 * and Statistics (ID 2054250), "How Much Does AI Model Performance Vary with
 * Training Sample Size? A Study of Diagnostic Classifiers, Data Scaling Laws,
 * and Confidence Cones". Only values the text states; the per-size bands in
 * its Figure 2 are plots without a table, so none are read off them.
 *
 * tests/confidence-cones.test.ts pins every value.
 */

/** One-SD half-width of AUROC across training draws (Section 4.1). */
export const WIDTH = {
  frozen: [0.003, 0.008] as const,
  scratch: [0.02, 0.08] as const,
}

/** From-scratch band versus frozen band, at every training size (Section 4.1). */
export const WIDER = { low: 7.1, high: 14.4 }

/** Training sizes, draws and architectures behind the from-scratch sweep (Section 4.1). */
export const SIZES = [50, 100, 200, 400, 800] as const
export const DRAWS = 50
export const ARCHITECTURES = ["ViT3D", "MINiT", "NIT"] as const
/** 3 architectures x 5 sizes x 50 draws. The paper states no overall run total. */
export const RETRAININGS = ARCHITECTURES.length * SIZES.length * DRAWS

export type Start = {
  label: string
  detail: string
  /** Width of the uncertainty band relative to a frozen encoder (Figure 3). */
  times: number
  pretrained: boolean
}

export const STARTS: readonly Start[] = [
  { label: "Frozen encoder", detail: "only the probe is refit", times: 1, pretrained: true },
  { label: "Adapter", detail: "on a frozen backbone", times: 1.0, pretrained: true },
  { label: "Fine-tune 4 blocks", detail: "of an 86M-parameter backbone", times: 1.2, pretrained: true },
  { label: "Train from scratch", detail: "random starting weights", times: 10.6, pretrained: false },
]

/** From-scratch width ~ N^b, after the finite-pool correction (Section 4.3, Figure 4). */
export const EXPONENT = { fit: -0.314, low: -0.39, high: -0.242, sampling: -0.5 }

/** Share of from-scratch variance from training randomness, 15 seeds (Section 4.4, Figure 5). */
export const RANDOMNESS = [
  { arch: "ViT3D", share: 51 },
  { arch: "NIT", share: 39 },
  { arch: "MINiT", share: 22 },
] as const

/** |r| between frozen-cone width and each effective rank, across 23 encoders (Section 5.2). */
export const RANK_FIT = {
  entropy: [0.92, 0.94] as const,
  participation: [0.78, 0.79] as const,
  encoders: 23,
  /** Spearman rho between the two ranks: 4 base encoders, then the 23-encoder set. */
  spearmanBase: 0.9,
  spearmanBuilt: 0.769,
}

/** Data (Section 3.1). ADNI's test-set size is not stated, so it is not shown. */
export const DATA = {
  adni: { scans: 2822, ad: 1157, cn: 1665, balanced: 1365 },
  nacc: { scans: 3749, dementia: 1409, cn: 2340, train: 2592, test: 1157, centers: 40 },
}

/** Encoders (Sections 3.2 and 5.2): 3 supervised + DINO + 19 built = 23. */
export const ENCODERS = [
  { names: "ViT3D, MINiT, NIT", count: 3, role: "Supervised. Used frozen, and retrained from scratch for every draw." },
  { names: "DINO", count: 1, role: "Self-supervised, ViT-B/16." },
  { names: "VICReg, InfoNCE, SimCLR, Barlow Twins", count: 19, role: "Variants built to pull the two effective ranks apart." },
] as const

/** Finite-pool correction to measured widths (Section 3.6), in percent. */
export const POOL_CORRECTION = { upTo200: [1, 4] as const, at800: 18 }
