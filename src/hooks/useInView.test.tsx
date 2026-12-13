import { act, render, screen } from '@testing-library/react'
import { useRef } from 'react'

import { useInView } from './useInView'

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void

function Probe() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref)
  return <div ref={ref}>{isInView ? 'widoczny' : 'ukryty'}</div>
}

describe('useInView', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('zgłasza widoczność po przecięciu i rozłącza obserwatora', () => {
    let trigger: ObserverCallback = () => undefined
    const disconnect = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: ObserverCallback) {
          trigger = callback
        }
        observe() {}
        disconnect = disconnect
      },
    )
    render(<Probe />)
    expect(screen.getByText('ukryty')).toBeInTheDocument()

    act(() => trigger([{ isIntersecting: true }]))
    expect(screen.getByText('widoczny')).toBeInTheDocument()
    expect(disconnect).toHaveBeenCalled()
  })

  it('bez IntersectionObserver uznaje element za widoczny', async () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<Probe />)
    expect(await screen.findByText('widoczny')).toBeInTheDocument()
  })
})
