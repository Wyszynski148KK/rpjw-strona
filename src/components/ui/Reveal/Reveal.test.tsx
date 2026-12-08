import { act, render, screen, waitFor } from '@testing-library/react'

import { Reveal } from './Reveal'

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void

describe('Reveal', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('treść jest w HTML od razu, a przy wsparciu view() animuje CSS', () => {
    vi.stubGlobal('CSS', { supports: () => true })
    render(<Reveal>Dlaczego warto</Reveal>)
    const element = screen.getByText('Dlaczego warto')
    expect(element.className).toContain('reveal')
    expect(element).toHaveAttribute('data-reveal', 'css')
  })

  it('bez wsparcia view() używa IntersectionObserver', async () => {
    let trigger: ObserverCallback = () => undefined
    vi.stubGlobal('CSS', { supports: () => false })
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: ObserverCallback) {
          trigger = callback
        }
        observe() {}
        disconnect() {}
      },
    )
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: 5000 } as DOMRect)

    render(<Reveal as="article">Karta</Reveal>)
    const element = screen.getByText('Karta')
    await waitFor(() => expect(element).toHaveAttribute('data-reveal', 'observer'))
    expect(element.className).toContain('pending')

    act(() => trigger([{ isIntersecting: true }]))
    expect(element.className).toContain('shown')
  })

  it('przy ograniczeniu ruchu nie ukrywa treści', async () => {
    vi.stubGlobal('CSS', { supports: () => false })
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    render(<Reveal>Statyczna</Reveal>)
    const element = screen.getByText('Statyczna')
    await waitFor(() => expect(element).toHaveAttribute('data-reveal', 'static'))
    expect(element.className).not.toContain('pending')
  })
})
