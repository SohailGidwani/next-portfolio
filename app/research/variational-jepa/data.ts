/**
 * Table 2 of the submitted ISBI 2027 manuscript ("Variational JEPA for
 * Dementia Staging From Brain MRI: A Low-Data Advantage"): absolute
 * frozen-probe scores at 25% and 100% of the pre-training data, for
 * pre-training runs 1 and 2. Copied from the table, not read off a figure.
 * The paper's Fig. 2 also has a 50% point, but only as a plot, so it is left
 * out rather than estimated.
 *
 * tests/variational-jepa.test.ts pins every value.
 */

export type Model = "det" | "emb" | "vox"
export type TaskId = "staging" | "binary" | "age"

/** [25% of the data, 100% of the data] */
export type Pair = readonly [number, number]

export type Task = {
  id: TaskId
  tab: string
  /** Read out under the chart when the tab is chosen. */
  live: string
  /** AUC is better higher; brain-age MAE is better lower, so its axis flips. */
  higherIsBetter: boolean
  decimals: number
  untrained: number
  /** Value at the bottom and at the top of the chart. */
  domain: readonly [number, number]
  runs: readonly [Record<Model, Pair>, Record<Model, Pair>]
}

export const TASKS: readonly Task[] = [
  {
    id: "staging",
    tab: "Staging",
    live: "3-class staging: cognitively normal, mild impairment or dementia. Higher AUC is better.",
    higherIsBetter: true,
    decimals: 3,
    untrained: 0.624,
    domain: [0.612, 0.722],
    runs: [
      { det: [0.661, 0.712], emb: [0.695, 0.704], vox: [0.676, 0.688] },
      { det: [0.663, 0.705], emb: [0.7, 0.699], vox: [0.684, 0.694] },
    ],
  },
  {
    id: "binary",
    tab: "CN vs dementia",
    live: "Cognitively normal versus dementia. Higher AUC is better.",
    higherIsBetter: true,
    decimals: 3,
    untrained: 0.732,
    domain: [0.72, 0.876],
    runs: [
      { det: [0.778, 0.864], emb: [0.831, 0.826], vox: [0.823, 0.813] },
      { det: [0.789, 0.848], emb: [0.825, 0.836], vox: [0.809, 0.814] },
    ],
  },
  {
    id: "age",
    tab: "Brain age",
    live: "Predicted brain age. This is error in years, so lower is better and the axis is flipped.",
    higherIsBetter: false,
    decimals: 2,
    untrained: 5.98,
    domain: [6.06, 5.08],
    runs: [
      { det: [5.73, 5.15], emb: [5.43, 5.27], vox: [5.49, 5.54] },
      { det: [5.64, 5.16], emb: [5.26, 5.17], vox: [5.43, 5.68] },
    ],
  },
]

export const MODEL_NAMES: Record<Model | "untrained", string> = {
  det: "Standard Neuro-JEPA",
  emb: "Variational, predicts embeddings",
  vox: "Variational, rebuilds voxels",
  untrained: "Untrained",
}

/**
 * Table 1 of the manuscript: T1 scans per cohort. Diagnosis counts do not add
 * up to the scan count for ADNI (37 scans with no diagnosis) or OASIS-3 (9),
 * as the paper's footnote says.
 */
export const COHORTS = [
  { name: "ADNI", place: "USA", scans: 9372, cn: 3202, mci: 4246, dementia: 1887, age: 74.9 },
  { name: "NACC", place: "USA", scans: 4411, cn: 2318, mci: 732, dementia: 1361, age: 71.4 },
  { name: "OASIS-3", place: "USA", scans: 1940, cn: 1528, mci: 43, dementia: 360, age: 70.7 },
  { name: "NIMHANS", place: "India", scans: 301, cn: 123, mci: 88, dementia: 90, age: 67.2 },
] as const

export const UNDIAGNOSED = { ADNI: 37, "OASIS-3": 9 } as const

/** Section II.A: subjects, and the pre-training split in scans. */
export const SUBJECTS = 7513
export const SPLIT = { train: 11116, validation: 2471, test: 2437 } as const

/** Section II.C: downstream test-set sizes, in scans. */
export const TEST_SETS = { staging: 4689, binary: 3257, age: 4831 } as const
