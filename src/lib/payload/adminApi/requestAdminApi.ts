type ErrorBody = {
  error?: string
  errors?: { message?: string; data?: { errors?: { message?: string }[] } }[]
}

export class AdminApiError extends Error {}

export type AdminApiRequest = {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  fallbackMessage: string
}

function readErrorMessage(body: ErrorBody): string | undefined {
  const [first] = body.errors ?? []
  return body.error ?? first?.data?.errors?.[0]?.message ?? first?.message
}

export async function requestAdminApi<T>(
  url: string,
  { method, body, fallbackMessage }: AdminApiRequest,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      method,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new AdminApiError(fallbackMessage)
  }
  const result = (await response.json().catch(() => ({}))) as T & ErrorBody
  if (!response.ok) throw new AdminApiError(readErrorMessage(result) ?? fallbackMessage)
  return result
}

export function getErrorMessage(error: unknown, fallbackMessage: string): string {
  return error instanceof AdminApiError ? error.message : fallbackMessage
}
