import fs from "node:fs"
import { afterEach, describe, expect, it, vi } from "vitest"
import { blogClosed } from "@/lib/blogClosed"

const HANDLERS = [
  "app/api/blogs/route.ts",
  "app/api/blogs/[id]/route.ts",
  "app/api/uploads/image/route.ts",
  "app/api/images/[id]/route.ts",
]

describe("the blog's endpoints, which have no login", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("are a 404 in production", () => {
    vi.stubEnv("NODE_ENV", "production")
    expect(blogClosed()?.status).toBe(404)
  })

  it("check that before anything else, in every handler", () => {
    for (const file of HANDLERS) {
      const source = fs.readFileSync(file, "utf8")
      const handlers = source.split(/export async function (?:GET|POST|DELETE|PUT|PATCH)/).slice(1)
      expect(handlers.length).toBeGreaterThan(0)
      for (const body of handlers) {
        const lock = body.indexOf("if (closed) return closed")
        expect(lock, file).toBeGreaterThan(-1)
        expect(lock, file).toBeLessThan(body.indexOf("await "))
      }
    }
  })
})
