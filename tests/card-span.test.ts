import { describe, expect, it } from "vitest"
import { cardSpan } from "@/app/utils/cardSpan"

describe("wide card rows", () => {
  it("fills every row exactly, for any number of cards", () => {
    for (let n = 1; n <= 24; n++) {
      let row = 0
      for (let i = 0; i < n; i++) {
        row += cardSpan(i, n)
        expect(row, `${n} cards, card ${i}`).toBeLessThanOrEqual(12)
        if (row === 12) row = 0
      }
      expect(row, `${n} cards leave a gap`).toBe(0)
    }
  })
})
