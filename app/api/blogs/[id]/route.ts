import { NextRequest, NextResponse } from 'next/server'
import { blogClosed } from '@/lib/blogClosed'
import { initDb, pool } from '@/lib/db'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const closed = blogClosed()
  if (closed) return closed

  try {
    await initDb()
    const resolvedParams = await params
    const id = Number(resolvedParams.id)
    if (!id || Number.isNaN(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
    await pool.query('DELETE FROM blogs WHERE id = $1', [id])
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to delete blog' }, { status: 500 })
  }
}
