/**
 * Everything the figures on this page draw, copied from the CSCI 566 repo
 * (github.com/SohailGidwani/CSCI-566-Project at f6b2d4d) so nothing here is
 * made up or recomputed by hand:
 *
 * - The puzzle is held-out puzzle #2 of run 037, from
 *   report/final/worked_example.json (edges as [source, label, target]).
 * - The two tables are the frozen ones in src/data/operators.py.
 * - The per-loop answers are the final checkpoints' `by_loop` predictions in
 *   the same file. The selected checkpoints get the training puzzle wrong
 *   too, which is why the figure is labelled "final checkpoint".
 * - Every other number is from the final report (report/final/evidence.csv).
 *
 * tests/looped-transformer.test.ts pins all of it.
 */

export type Edge = readonly [source: number, label: number, target: number]

export const EDGES: readonly Edge[] = [
  [5, 4, 9], [11, 5, 3], [13, 2, 22], [0, 3, 6], [15, 0, 21], [2, 0, 1], [7, 0, 4], [8, 5, 20],
  [16, 3, 1], [11, 2, 4], [13, 1, 11], [22, 3, 14], [5, 5, 0], [0, 5, 23], [14, 2, 12], [23, 3, 12],
  [6, 3, 18], [15, 1, 9], [13, 4, 7], [15, 5, 5], [6, 0, 14], [2, 4, 22], [5, 3, 2], [22, 4, 12],
  [17, 1, 13], [6, 4, 16], [2, 0, 21], [21, 1, 12], [9, 5, 8], [10, 0, 3], [13, 2, 19], [17, 0, 15],
]

/** The answer path from s = 17 to t = 3. */
export const PATH: readonly Edge[] = [[17, 1, 13], [13, 1, 11], [11, 5, 3]]
export const SOURCE = 17
export const TARGET = 3

/**
 * Where each node is drawn: [column, height from 0 to 1]. Columns follow the
 * longest path from a source, as the report draws it, except that nodes with
 * no way in or no way out may slide a column. Heights came out of a small
 * search for a layout where no edge passes through a node or a label.
 */
export const POS: Record<number, readonly [col: number, y: number]> = {
  17: [0, 0.5], 10: [0, 0.97],
  15: [1, 0.214], 13: [1, 0.5],
  19: [2, 0.03], 5: [2, 0.219], 11: [2, 0.5], 7: [2, 0.846],
  9: [3, 0.034], 0: [3, 0.222], 3: [3, 0.5], 2: [3, 0.69], 4: [3, 0.912],
  8: [4, 0.041], 23: [4, 0.33], 21: [4, 0.502], 6: [4, 0.74], 22: [4, 0.951],
  16: [5, 0.256], 14: [5, 0.711],
  18: [6, 0.168], 1: [6, 0.484], 12: [6, 0.69], 20: [6, 0.97],
}

/** The one edge that bends: a straight 5 to 2 would cut through the path's last label. */
export const BEND: Record<string, readonly [number, number]> = {
  "5-2": [0.682, 0.678],
}

/** Cell [value so far][next label]. */
export const S3 = [
  [0, 1, 2, 3, 4, 5],
  [1, 0, 4, 5, 2, 3],
  [2, 3, 0, 1, 5, 4],
  [3, 2, 5, 4, 0, 1],
  [4, 5, 1, 0, 3, 2],
  [5, 4, 3, 2, 1, 0],
] as const

export const LATIN = [
  [0, 4, 3, 1, 5, 2],
  [2, 0, 4, 5, 1, 3],
  [4, 5, 2, 0, 3, 1],
  [5, 3, 1, 4, 2, 0],
  [3, 1, 0, 2, 4, 5],
  [1, 2, 5, 3, 0, 4],
] as const

type Table = typeof S3 | typeof LATIN
export const combine = (table: Table, a: number, b: number) => table[a][b]

/** Left to right: (1 ⊙ 1) ⊙ 5. */
export const leftFold = (table: Table, labels: readonly number[]) =>
  labels.slice(1).reduce((value, label) => combine(table, value, label), labels[0])

/** Last two first: 1 ⊙ (1 ⊙ 5). */
export const rightGrouping = (table: Table, [a, b, c]: readonly number[]) =>
  combine(table, a, combine(table, b, c))

export const LABELS = PATH.map(([, label]) => label)

export type LoopRow = { name: string; gold: number; byLoop: readonly number[] }

/** Answer after each of 16 loops, final checkpoints of run 037. */
export const LOOP_ROWS: { seen: readonly LoopRow[]; fresh: readonly LoopRow[] } = {
  seen: [
    { name: "Training puzzle · S3", gold: 3, byLoop: Array(16).fill(3) },
    { name: "Training puzzle · Latin", gold: 4, byLoop: Array(16).fill(4) },
  ],
  fresh: [
    { name: "New puzzle · S3", gold: 5, byLoop: [0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0] },
    { name: "New puzzle · Latin", gold: 2, byLoop: Array(16).fill(0) },
  ],
}

/** The loop the model is scored on (it trained on 1 to 8). */
export const SCORED_LOOP = 8
