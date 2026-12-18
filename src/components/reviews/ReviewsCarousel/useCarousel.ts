import { useCallback, useEffect, useRef, useState } from 'react'

export type CarouselPosition = {
  index: number
  atStart: boolean
  atEnd: boolean
}

const edgeTolerance = 8

const keyDirections: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

function getStep(track: HTMLElement): number {
  const [first, second] = track.querySelectorAll<HTMLElement>('[data-slide]')
  if (!first) return 1
  return (second ? second.offsetLeft - first.offsetLeft : first.offsetWidth) || 1
}

export function measurePosition(track: HTMLElement): CarouselPosition {
  const { scrollLeft, scrollWidth, clientWidth } = track
  return {
    index: Math.max(0, Math.round(scrollLeft / getStep(track))),
    atStart: scrollLeft <= edgeTolerance,
    atEnd: scrollLeft >= scrollWidth - clientWidth - edgeTolerance,
  }
}

export function useCarousel(count: number) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<CarouselPosition>({
    index: 0,
    atStart: true,
    atEnd: count <= 1,
  })

  const move = useCallback((direction: number) => {
    const track = trackRef.current
    if (!track) return
    track.scrollTo({ left: (measurePosition(track).index + direction) * getStep(track) })
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let frame = 0
    const update = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => setPosition(measurePosition(track)))
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = keyDirections[event.key]
      if (!direction || event.target !== track) return
      event.preventDefault()
      move(direction)
    }
    update()
    track.addEventListener('scroll', update, { passive: true })
    track.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', update)
    return () => {
      window.cancelAnimationFrame(frame)
      track.removeEventListener('scroll', update)
      track.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', update)
    }
  }, [count, move])

  return { trackRef, position, move }
}
