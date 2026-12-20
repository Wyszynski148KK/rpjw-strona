export const noStoreHeaders = { 'Cache-Control': 'no-store, no-transform' }

export function reply(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: noStoreHeaders })
}

export function replyError(message: string, status: number): Response {
  return reply({ error: message }, status)
}
