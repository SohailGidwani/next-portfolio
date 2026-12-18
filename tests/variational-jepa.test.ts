import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { COHORTS, SPLIT, SUBJECTS, TASKS, TEST_SETS, UNDIAGNOSED } from "@/app/research/variational-jepa/data"
import { research } from "@/app/data/research"

const root = process.cwd()
const read = (relativePath: string) => fs.readFileSync(path.join(root, relativePath), "utf8")

// Source of truth: Table 2 and the text of the ISBI 2027 submission,
// "Variational JEPA for Dementia Staging From Brain MRI: A Low-Data Advantage".
describe("Variational JEPA page matches the submitted manuscript", () => {
  it("charts Table 2 exactly", () => {
    const byId = Object.fromEntries(TASKS.map((t) => [t.id, t]))
    expect(byId.staging.untrained).toBe(0.624)
    expect(byId.staging.runs).toEqual([
      { det: [0.661, 0.712], emb: [0.695, 0.704], vox: [0.676, 0.688] },
      { det: [0.663, 0.705], emb: [0.7, 0.699], vox: [0.684, 0.694] },
    ])
    expect(byId.binary.untrained).toBe(0.732)
    expect(byId.binary.runs).toEqual([
      { det: [0.778, 0.864], emb: [0.831, 0.826], vox: [0.823, 0.813] },
      { det: [0.789, 0.848], emb: [0.825, 0.836], vox: [0.809, 0.814] },
    ])
    expect(byId.age.untrained).toBe(5.98)
    expect(byId.age.runs).toEqual([
      { det: [5.73, 5.15], emb: [5.43, 5.27], vox: [5.49, 5.54] },
      { det: [5.64, 5.16], emb: [5.26, 5.17], vox: [5.43, 5.68] },
    ])
  })

  it("only makes the claim every task and run in the chart supports", () => {
    for (const task of TASKS) {
      const better = (a: number, b: number) => (task.higherIsBetter ? a > b : a < b)
      for (const run of task.runs) {
        // With a quarter of the data, both variational models lead...
        expect(better(run.emb[0], run.det[0])).toBe(true)
        expect(better(run.vox[0], run.det[0])).toBe(true)
        // ...and with all of it, the standard model overtakes them.
        expect(better(run.det[1], run.emb[1])).toBe(true)
        expect(better(run.det[1], run.vox[1])).toBe(true)
      }
      // Every value sits inside the drawn range.
      const [lo, hi] = [...task.domain].sort((a, b) => a - b)
      for (const run of task.runs) for (const pair of Object.values(run)) for (const v of pair) {
        expect(v).toBeGreaterThan(lo)
        expect(v).toBeLessThan(hi)
      }
    }
  })

  it("copies Table 1 and the splits exactly", () => {
    expect(COHORTS.map((c) => [c.name, c.scans, c.cn, c.mci, c.dementia, c.age])).toEqual([
      ["ADNI", 9372, 3202, 4246, 1887, 74.9],
      ["NACC", 4411, 2318, 732, 1361, 71.4],
      ["OASIS-3", 1940, 1528, 43, 360, 70.7],
      ["NIMHANS", 301, 123, 88, 90, 67.2],
    ])
    const total = COHORTS.reduce((n, c) => n + c.scans, 0)
    expect(total).toBe(16024)
    expect(SPLIT.train + SPLIT.validation + SPLIT.test).toBe(total)
    expect(SUBJECTS).toBe(7513)
    expect(TEST_SETS).toEqual({ staging: 4689, binary: 3257, age: 4831 })
    // The paper's footnote: rows whose diagnoses don't add up to the scans.
    for (const c of COHORTS) {
      const missing = c.scans - c.cn - c.mci - c.dementia
      expect(missing).toBe(UNDIAGNOSED[c.name as keyof typeof UNDIAGNOSED] ?? 0)
    }
  })

  it("keeps to the paper's wording and status", () => {
    const page = read("app/research/variational-jepa/page.tsx")
    const entry = research.find((r) => r.id === "variational-jepa")
    expect(entry?.status).toBe("in-review")
    expect(entry?.href).toBe("/research/variational-jepa")
    expect(page).toContain("Submitted · under review")
    expect(page).toContain("IEEE ISBI 2027")
    expect(page).toContain("generally stronger")
    expect(page).toContain('value="45 / 48"')
    // Not in the paper, so never on the site.
    expect(page).not.toMatch(/82 pre-training|anatomical order/)
    // Under review: no article data claiming a publication date.
    expect(page).not.toMatch(/"@type":\s*"ScholarlyArticle"|datePublished:/)
  })
})
