import { act, render, screen } from '@testing-library/react'

import { Toast } from './Toast'

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('jest regionem live i znika po czasie', () => {
    const onDismiss = vi.fn()
    render(<Toast message="Skopiowano adres e-mail" onDismiss={onDismiss} />)
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Skopiowano adres e-mail')
    expect(status.className).toContain('visible')

    act(() => vi.advanceTimersByTime(1800))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('bez komunikatu pozostaje w DOM, ale ukryty', () => {
    render(<Toast message={null} onDismiss={() => undefined} />)
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()
    expect(status.className).not.toContain('visible')
  })
})
