import { render, screen } from '@testing-library/react'

import { AiUsageSummary } from './AiUsageSummary'

import type { Payload } from 'payload'

describe('AiUsageSummary', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('pokazuje sumę tokenów z bieżącego miesiąca i limit', async () => {
    vi.stubEnv('AI_MONTHLY_TOKEN_LIMIT', '2000')
    const find = async () => ({ docs: [{ limitTokens: 400 }, { limitTokens: 100 }] })
    render(await AiUsageSummary({ payload: { find } as unknown as Payload }))
    expect(screen.getByText(/W tym miesiącu/)).toHaveTextContent(/500 z 2\s?000 tokenów \(25%\)/)
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '25')
  })
})
