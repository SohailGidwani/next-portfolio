/**
 * The blog's read, write and upload endpoints have no login, so they answer
 * only on a developer's own machine. In production every one of them is a 404.
 * Before reopening any of this, put authentication in front of the writes and
 * limit uploads to images: a stored file is served from this domain.
 */
export function blogClosed(): Response | null {
  return process.env.NODE_ENV === 'production' ? new Response('Not found', { status: 404 }) : null
}
