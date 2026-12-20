export function stubDialog(): void {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
  }
}

export function stubAiResponse(body: unknown, status = 200) {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json(body, { status }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export function sentBody(fetchMock: ReturnType<typeof stubAiResponse>): unknown {
  return JSON.parse(String(fetchMock.mock.calls[0][1].body))
}
