/**
 * How many of 12 columns card `i` of `n` takes on a wide screen. Rows of
 * three, with the last one or two rows evened out so no card is ever left
 * alone beside a gap: 4 is two pairs, 5 is three and a pair, 7 is three and
 * two pairs. Adding a paper or a project needs no layout change.
 */
export function cardSpan(i: number, n: number): 4 | 6 | 12 {
  if (n === 1) return 12
  const over = n % 3
  if (over === 1) return i >= n - 4 ? 6 : 4
  if (over === 2) return i >= n - 2 ? 6 : 4
  return 4
}

// Whole class names, so Tailwind can see them.
export const SPAN_CLASS = { 4: "wide:col-span-4", 6: "wide:col-span-6", 12: "wide:col-span-12" } as const
