import { requestAi, streamDraft } from './requestAi'

function streamOf(chunks: string[]): Response {
  const encoder = new TextEncoder()
  return new Response(
    new ReadableStream({
      start(controller) {
        chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)))
        controller.close()
      },
    }),
  )
}

describe('zapytania panelu do AI', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('składa strumień z podzielonych linii', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        streamOf([
          '{"type":"text","te',
          'xt":"Ala "}\n{"type":"text","text":"ma"}\n',
          '{"type":"done","warnings":["Uwaga"]}\n',
        ]),
      ),
    )
    let text = ''
    await expect(streamDraft({}, (part) => (text += part))).resolves.toEqual(['Uwaga'])
    expect(text).toBe('Ala ma')
  })

  it('zgłasza błąd ze strumienia i przerwane połączenie', async () => {
    vi.stubGlobal('fetch', async () => streamOf(['{"type":"error","message":"Błąd AI"}\n']))
    await expect(streamDraft({}, () => undefined)).rejects.toThrow('Błąd AI')
    vi.stubGlobal('fetch', async () => streamOf(['{"type":"text","text":"a"}\n']))
    await expect(streamDraft({}, () => undefined)).rejects.toThrow('przerwane')
  })

  it('pokazuje komunikat z serwera', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ error: 'Limit' }, { status: 429 }))
    await expect(requestAi('titles', {})).rejects.toThrow('Limit')
  })
})
