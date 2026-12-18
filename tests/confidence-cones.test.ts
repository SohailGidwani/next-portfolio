import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  DATA,
  ENCODERS,
  EXPONENT,
  POOL_CORRECTION,
  RANDOMNESS,
  RANK_FIT,
  RETRAININGS,
  SIZES,
  STARTS,
  WIDER,
  WIDTH,
} from "@/app/research/confidence-cones/data"
import { research } from "@/app/data/research"

const root = process.cwd()
const read = (relativePath: string) => fs.readFileSync(path.join(root, relativePath), "utf8")

// Source of truth: the manuscript submitted to Frontiers in Applied
// Mathematics and Statistics (ID 2054250), Sections 3.1 to 6 and Figures 3 to 7.
describe("Confidence Cones page matches the submitted manuscript", () => {
  it("uses the paper's numbers", () => {
    expect(WIDTH).toEqual({ frozen: [0.003, 0.008], scratch: [0.02, 0.08] })
    expect(WIDER).toEqual({ low: 7.1, high: 14.4 })
    expect([...SIZES]).toEqual([50, 100, 200, 400, 800])
    expect(RETRAININGS).toBe(750)
    expect(STARTS.map((s) => [s.label, s.times, s.pretrained])).toEqual([
      ["Frozen encoder", 1, true],
      ["Adapter", 1.0, true],
      ["Fine-tune 4 blocks", 1.2, true],
      ["Train from scratch", 10.6, false],
    ])
    expect(EXPONENT).toEqual({ fit: -0.314, low: -0.39, high: -0.242, sampling: -0.5 })
    expect(RANDOMNESS.map((r) => [r.arch, r.share])).toEqual([
      ["ViT3D", 51],
      ["NIT", 39],
      ["MINiT", 22],
    ])
    expect(RANK_FIT).toEqual({
      entropy: [0.92, 0.94],
      participation: [0.78, 0.79],
      encoders: 23,
      spearmanBase: 0.9,
      spearmanBuilt: 0.769,
    })
    expect(DATA).toEqual({
      adni: { scans: 2822, ad: 1157, cn: 1665, balanced: 1365 },
      nacc: { scans: 3749, dementia: 1409, cn: 2340, train: 2592, test: 1157, centers: 40 },
    })
    expect(DATA.adni.ad + DATA.adni.cn).toBe(DATA.adni.scans)
    expect(DATA.nacc.dementia + DATA.nacc.cn).toBe(DATA.nacc.scans)
    expect(DATA.nacc.train + DATA.nacc.test).toBe(DATA.nacc.scans)
    // Harmonic mean of the two ADNI classes, as the paper defines it.
    expect(Math.round((2 * DATA.adni.ad * DATA.adni.cn) / (DATA.adni.ad + DATA.adni.cn))).toBe(DATA.adni.balanced)
    expect(ENCODERS.map((e) => e.count)).toEqual([3, 1, 19])
    expect(ENCODERS.reduce((n, e) => n + e.count, 0)).toBe(RANK_FIT.encoders)
    expect(POOL_CORRECTION).toEqual({ upTo200: [1, 4], at800: 18 })
  })

  it("draws the illustration's error bars inside the measured ranges", () => {
    const figure = read("app/research/confidence-cones/components/IsItReal.tsx")
    const halves = [...figure.matchAll(/half: (0\.\d+)/g)].map((m) => Number(m[1]))
    expect(halves).toHaveLength(2)
    expect(halves[0]).toBeGreaterThanOrEqual(WIDTH.frozen[0])
    expect(halves[0]).toBeLessThanOrEqual(WIDTH.frozen[1])
    expect(halves[1]).toBeGreaterThanOrEqual(WIDTH.scratch[0])
    expect(halves[1]).toBeLessThanOrEqual(WIDTH.scratch[1])
    expect(figure).toContain("The scores are made up")
  })

  it("keeps to the paper's wording and status, and drops what it does not say", () => {
    const page = read("app/research/confidence-cones/page.tsx")
    const entry = research.find((r) => r.id === "confidence-cones")
    expect(entry?.status).toBe("in-review")
    expect(entry?.href).toBe("/research/confidence-cones")
    expect(page).toContain("Frontiers in Applied Mathematics and Statistics")
    for (const file of [
      "app/research/confidence-cones/page.tsx",
      "app/research/confidence-cones/components/Findings.tsx",
      "app/components/Experience.tsx",
      "app/data/research.ts",
    ]) {
      // Only allowed inside the registry's explanatory comment.
      const text = read(file).replace(/^\s*\/\/.*$/gm, "")
      expect(text).not.toMatch(/1,225|Malliavin/)
    }
    expect(page).not.toMatch(/"@type":\s*"ScholarlyArticle"|datePublished:/)
  })
})
