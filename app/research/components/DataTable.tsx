import type { ReactNode } from "react"

type Column = { label: string; numeric?: boolean; wide?: boolean }

/**
 * A compact data table in the MEMOIR page's style: a mono label, quiet
 * rules, numbers right-aligned in tabular figures, and an optional accent
 * total row. Scrolls sideways on a narrow phone rather than squeezing.
 * Columns marked `wide` are dropped below 640px.
 */
export default function DataTable({
  label,
  columns,
  rows,
  total,
  note,
}: {
  label: string
  columns: Column[]
  rows: ReactNode[][]
  total?: ReactNode[]
  note?: ReactNode
}) {
  const cell = (c: Column, i: number) =>
    `py-2 ${i === 0 ? "pr-3 text-left" : c.numeric ? "pl-3 text-right font-mono tabular-nums" : "pl-3 text-left"} ${
      c.wide ? "hidden sm:table-cell" : ""
    }`
  return (
    <div className="overflow-x-auto rounded border border-border bg-card/40 p-4 sm:p-5">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
      <table className="mt-3 w-full text-sm">
        <thead>
          <tr className="border-b border-border/70 font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
            {columns.map((c, i) => (
              <th key={c.label} scope="col" className={`${cell(c, i)} font-normal`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((value, i) => (
                <td key={i} className={`${cell(columns[i], i)} ${i === 0 ? "text-foreground" : "text-muted-foreground"}`}>
                  {value}
                </td>
              ))}
            </tr>
          ))}
          {total ? (
            <tr className="font-mono text-[11px] uppercase tracking-[0.15em] text-accent">
              {total.map((value, i) => (
                <td key={i} className={cell(columns[i], i)}>
                  {value}
                </td>
              ))}
            </tr>
          ) : null}
        </tbody>
      </table>
      {note ? <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{note}</p> : null}
    </div>
  )
}
