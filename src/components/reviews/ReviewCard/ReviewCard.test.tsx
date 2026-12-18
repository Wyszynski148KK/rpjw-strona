import { act, fireEvent, render, screen } from '@testing-library/react'

import { ReviewCard } from './ReviewCard'

import type { ReviewCardData } from '@/types/reviews'

const review: ReviewCardData = {
  id: 1,
  author: 'Anna K.',
  rating: 4,
  text: 'Bardzo długa treść opinii.',
  date: '2026-12-10T12:00:00.000Z',
  reviewUrl: 'https://maps.app.goo.gl/abc',
}

describe('ReviewCard', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('pokazuje inicjał, autora, datę, ocenę, treść i link do Google', () => {
    render(<ReviewCard review={review} />)
    expect(screen.getByRole('article', { name: 'Opinia: Anna K.' })).toBeInTheDocument()
    expect(screen.getByText('A')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('grudzień 2026')).toHaveAttribute('datetime', '2026-12')
    expect(screen.getByRole('img', { name: 'Ocena 4 na 5' })).toBeInTheDocument()
    expect(screen.getByText('4/5')).toBeInTheDocument()
    expect(screen.getByText(review.text)).toBeInTheDocument()
    const link = screen.getByRole('link', { name: /Opinia w\sGoogle/ })
    expect(link).toHaveAttribute('href', review.reviewUrl)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener')
  })

  it('bez linku nie pokazuje odnośnika, a krótkiej treści nie rozwija', () => {
    render(<ReviewCard review={{ ...review, reviewUrl: null }} />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('rozwija i zwija przyciętą treść', () => {
    let notify = () => {}
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notify = callback
        }
        observe() {}
        disconnect() {}
      },
    )
    render(<ReviewCard review={review} />)
    const text = screen.getByText(review.text)
    Object.defineProperty(text, 'scrollHeight', { value: 300 })
    Object.defineProperty(text, 'clientHeight', { value: 150 })
    act(() => notify())

    const button = screen.getByRole('button', { name: /Czytaj więcej/ })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(text).toHaveClass('clamped')
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveTextContent('Zwiń')
    expect(text).not.toHaveClass('clamped')
  })
})
