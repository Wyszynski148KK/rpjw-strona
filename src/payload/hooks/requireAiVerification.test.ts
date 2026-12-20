import { aiPublishBlockedMessage } from '@/config/ai'

import { requireAiVerification } from './requireAiVerification'

type HookArgs = Parameters<typeof requireAiVerification>[0]

const run = (data: object, originalDoc?: object) =>
  requireAiVerification({ data, originalDoc } as unknown as HookArgs)

describe('blokada publikacji niesprawdzonego tekstu z AI', () => {
  it('blokuje publikację bez weryfikacji, także gdy flagi są tylko w zapisanym dokumencie', () => {
    expect(() => run({ _status: 'published', aiGenerated: true })).toThrow(aiPublishBlockedMessage)
    expect(() => run({ _status: 'published' }, { aiGenerated: true, aiVerified: false })).toThrow(
      aiPublishBlockedMessage,
    )
  })

  it('pozwala zapisać szkic i opublikować sprawdzony tekst', () => {
    const draft = { _status: 'draft', aiGenerated: true }
    expect(run(draft)).toBe(draft)
    expect(() => run({ _status: 'published', aiGenerated: true, aiVerified: true })).not.toThrow()
    expect(() => run({ _status: 'published' })).not.toThrow()
  })
})
