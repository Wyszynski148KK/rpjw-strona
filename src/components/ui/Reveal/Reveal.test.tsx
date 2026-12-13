import { act, render, screen, waitFor } from '@testing-library/react'

import { Reveal } from './Reveal'

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void

let triggerIntersection: ObserverCallback = () => undefined
const observedElements: Element[] = []

class FakeIntersectionObserver {
  constructor(callback: ObserverCallback) {
    triggerIntersection = callback
  }
  observe(element: Element) {
    observedElements.push(element)
  }
  disconnect() {}
}

describe('Reveal', () => {
  beforeEach(() => {
    triggerIntersection = () => undefined
    observedElements.length = 0
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: 5000 } as DOMRect)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('treść jest w HTML od razu, a przy wsparciu view() animuje CSS', () => {
    vi.stubGlobal('CSS', { supports: () => true })
    render(<Reveal>Dlaczego warto</Reveal>)
    const element = screen.getByText('Dlaczego warto')
    expect(element.className).toContain('reveal')
    expect(element).toHaveAttribute('data-reveal', 'css')
  })

  it('bez wsparcia view() używa IntersectionObserver', async () => {
    vi.stubGlobal('CSS', { supports: () => false })
    render(<Reveal as="article">Karta</Reveal>)
    const element = screen.getByText('Karta')
    await waitFor(() => expect(observedElements).toContain(element))
    expect(element).toHaveAttribute('data-reveal', 'observer')
    expect(element.className).toContain('pending')

    act(() => triggerIntersection([{ isIntersecting: true }]))
    expect(element.className).toContain('shown')
  })

  it('bez IntersectionObserver pokazuje element od razu', async () => {
    vi.stubGlobal('CSS', { supports: () => false })
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<Reveal>Bez obserwatora</Reveal>)
    const element = screen.getByText('Bez obserwatora')
    await waitFor(() => expect(element).toHaveAttribute('data-reveal', 'observer'))
    await waitFor(() => expect(element.className).toContain('shown'))
    expect(element.className).not.toContain('pending')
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
