import { act, fireEvent, render, screen } from '@testing-library/react'

import { ReviewsCarousel } from './ReviewsCarousel'

const slideStep = 320

function setup(count = 4) {
  render(
    <ReviewsCarousel labelledBy="naglowek" head={<h2 id="naglowek">Opinie</h2>}>
      {Array.from({ length: count }, (_, index) => (
        <p key={index}>Opinia nr {index + 1}</p>
      ))}
    </ReviewsCarousel>,
  )
  const track = screen.getByRole('region', { name: /Lista opinii/ })
  const scrollTo = vi.fn(({ left }: { left: number }) => {
    track.scrollLeft = left
    fireEvent.scroll(track)
  })
  Object.defineProperty(track, 'scrollTo', { value: scrollTo })
  Object.defineProperty(track, 'scrollWidth', { value: slideStep * count })
  Object.defineProperty(track, 'clientWidth', { value: slideStep })
  track.querySelectorAll('[data-slide]').forEach((slide, index) => {
    Object.defineProperty(slide, 'offsetLeft', { value: index * slideStep })
  })
  return { track, scrollTo }
}

const nextFrame = () => act(() => new Promise((resolve) => setTimeout(resolve, 40)))

describe('ReviewsCarousel', () => {
  it('opisuje karuzelę i renderuje wszystkie opinie', () => {
    setup()
    expect(screen.getByRole('group', { name: 'Opinie' })).toHaveAttribute(
      'aria-roledescription',
      'karuzela',
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByRole('button', { name: 'Poprzednie opinie' })).toBeDisabled()
  })

  it('przewija strzałkami i aktualizuje licznik', async () => {
    const { scrollTo } = setup()
    await nextFrame()
    fireEvent.click(screen.getByRole('button', { name: 'Następne opinie' }))
    expect(scrollTo).toHaveBeenLastCalledWith({ left: slideStep })
    await nextFrame()
    expect(screen.getByText(/Opinia 2 z/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Poprzednie opinie' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Poprzednie opinie' }))
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0 })
  })

  it('obsługuje klawisze strzałek i blokuje przycisk na końcu', async () => {
    const { track, scrollTo } = setup(2)
    await nextFrame()
    fireEvent.keyDown(track, { key: 'ArrowRight' })
    expect(scrollTo).toHaveBeenLastCalledWith({ left: slideStep })
    await nextFrame()
    expect(screen.getByRole('button', { name: 'Następne opinie' })).toBeDisabled()
    fireEvent.keyDown(track, { key: 'ArrowLeft' })
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0 })
  })
})
