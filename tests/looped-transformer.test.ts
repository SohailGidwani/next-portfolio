import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  BEND,
  EDGES,
  LABELS,
  LATIN,
  LOOP_ROWS,
  PATH,
  POS,
  S3,
  combine,
  leftFold,
  rightGrouping,
} from "@/app/projects/looped-transformer/data"
import { projects } from "@/app/data/projects"

const root = process.cwd()
const read = (relativePath: string) => fs.readFileSync(path.join(root, relativePath), "utf8")

// Source of truth: github.com/SohailGidwani/CSCI-566-Project at f6b2d4d,
// report/final/worked_example.json and report/final/CSCI566_Final_Report_Group46.pdf.
describe("Looped Transformer page matches the CSCI 566 report", () => {
  it("draws held-out puzzle #2 of run 037 exactly", () => {
    expect(EDGES).toHaveLength(32)
    expect(Object.keys(POS)).toHaveLength(24)
    expect(PATH).toEqual([[17, 1, 13], [13, 1, 11], [11, 5, 3]])
    for (const edge of PATH) expect(EDGES).toContainEqual(edge)
    // Every edge runs left to right in the drawing.
    for (const [s, , t] of EDGES) expect(POS[s][0]).toBeLessThan(POS[t][0])
    for (const key of Object.keys(BEND)) {
      const [s, t] = key.split("-").map(Number)
      expect(EDGES.some(([a, , b]) => a === s && b === t)).toBe(true)
    }
  })

  it("uses the frozen tables and gets the report's four lookups", () => {
    // Latin squares: every class once per row and column.
    for (const table of [S3, LATIN]) {
      for (let i = 0; i < 6; i++) {
        expect([...table[i]].sort()).toEqual([0, 1, 2, 3, 4, 5])
        expect(table.map((row) => row[i]).sort()).toEqual([0, 1, 2, 3, 4, 5])
      }
    }
    // S3 is associative; the Latin table fails on 169 of 216 triples.
    let s3Failures = 0
    let latinFailures = 0
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 6; b++)
        for (let c = 0; c < 6; c++) {
          if (combine(S3, combine(S3, a, b), c) !== combine(S3, a, combine(S3, b, c))) s3Failures++
          if (combine(LATIN, combine(LATIN, a, b), c) !== combine(LATIN, a, combine(LATIN, b, c))) latinFailures++
        }
    expect(s3Failures).toBe(0)
    expect(latinFailures).toBe(169)

    expect(LABELS).toEqual([1, 1, 5])
    expect(leftFold(S3, LABELS)).toBe(5)
    expect(leftFold(LATIN, LABELS)).toBe(2)
    expect(rightGrouping(S3, LABELS)).toBe(5)
    expect(rightGrouping(LATIN, LABELS)).toBe(5)
  })

  it("shows the final checkpoints' saved answers, loop by loop", () => {
    expect(LOOP_ROWS.seen.map((r) => [r.gold, [...r.byLoop]])).toEqual([
      [3, Array(16).fill(3)],
      [4, Array(16).fill(4)],
    ])
    expect(LOOP_ROWS.fresh.map((r) => [r.gold, [...r.byLoop]])).toEqual([
      [5, [0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0]],
      [2, Array(16).fill(0)],
    ])
  })

  it("states every number beside its baseline and nothing the report does not", () => {
    const page = read("app/projects/looped-transformer/page.tsx")
    const narrowing = read("app/projects/looped-transformer/components/NarrowingFigure.tsx")
    const grid = read("app/projects/looped-transformer/components/LoopGrid.tsx")

    expect(page).toContain("98–99%")
    expect(page).toContain("18–21%")
    expect(page).toContain("Guessing the most common answer gets 17%")
    expect(page).toContain("never trained, so the question is still open")
    expect(narrowing).toContain('"391 / 400"')
    expect(narrowing).toContain('"400 / 400"')
    expect(narrowing).toContain('value: "31.3%"')
    expect(narrowing).toContain('value: "12.3%"')
    expect(narrowing).toContain('value: "16.3%"')
    expect(narrowing).toContain('value: "17.5%"')
    // The one-edge result is a different model, and the copy says so.
    expect(narrowing).toContain("A separate model")
    expect(narrowing).toContain("No graph here")
    // The selected checkpoint gets the training puzzle wrong too.
    expect(grid).toContain("Final checkpoint")
    expect(page).not.toMatch(/learned to stop|learns to think longer|solved/i)
  })

  it("is featured in Tech Updates' place without claiming raw accuracy on the card", () => {
    const entry = projects.find((p) => p.id === "looped-transformer")
    expect(entry?.featured).toBe(true)
    expect(entry?.outcome).not.toMatch(/\d+(\.\d+)?%/)
    expect(projects.find((p) => p.id === "tech-updates")?.featured).toBe(false)
    expect(projects.filter((p) => p.featured)).toHaveLength(5)
  })
})
