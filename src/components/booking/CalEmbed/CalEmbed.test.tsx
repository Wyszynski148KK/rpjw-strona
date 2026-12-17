import { act, render, screen } from '@testing-library/react'

import { CalEmbed } from './CalEmbed'
import { buildCalEmbedConfig, calEmbedUi } from './embedConfig'
import { disableFrameScrolling } from './useCalEmbed'

const calApi = vi.fn()

vi.mock('@calcom/embed-react', () => ({
  default: () => <div data-testid="cal-inline" />,
  getCalApi: () => Promise.resolve(calApi),
}))

vi.mock('next/dynamic', () => ({
  default: () =>
    function CalMock() {
      return <div data-testid="cal-inline" />
    },
}))

describe('buildCalEmbedConfig', () => {
  it('ustawia widok miesiąca, jasny motyw i wypełnia „Krótki opis sprawy”', () => {
    expect(buildCalEmbedConfig('Sprawa: kredyty frankowe')).toEqual({
      layout: 'month_view',
      theme: 'light',
      notes: 'Sprawa: kredyty frankowe',
    })
    expect(buildCalEmbedConfig(null)).toEqual({ layout: 'month_view', theme: 'light' })
  })

  it('kolor marki #CBA36D i ciemny tekst na przyciskach', () => {
    expect(calEmbedUi.styles.branding.brandColor).toBe('#CBA36D')
    expect(calEmbedUi.cssVarsPerTheme.light['cal-brand-text']).toBe('#131313')
    expect(calEmbedUi.cssVarsPerTheme.light['cal-bg-muted']).toBe('#f5f3ee')
    expect(calEmbedUi.cssVarsPerTheme.light['cal-border-subtle']).toBe('#e3dfd6')
    expect(calEmbedUi.cssVarsPerTheme.light.radius).toBe('2px')
    expect(calEmbedUi.hideEventTypeDetails).toBe(false)
    expect(calEmbedUi.theme).toBe('light')
  })
})

describe('CalEmbed', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    calApi.mockReset()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private callback: IntersectionObserverCallback) {}
        observe() {
          this.callback(
            [{ isIntersecting: true } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          )
        }
        disconnect() {}
      },
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('pokazuje szkielet, a po zdarzeniu linkReady sam kalendarz', async () => {
    render(<CalEmbed calLink="kancelaria" fallback={<p>Zapasowy kontakt</p>} />)
    expect(screen.getByRole('status')).toBeInTheDocument()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(calApi).toHaveBeenCalledWith('ui', calEmbedUi)
    const readyCall = calApi.mock.calls.find(
      ([command, options]) => command === 'on' && options.action === 'linkReady',
    )
    act(() => readyCall?.[1].callback())
    expect(screen.getByTestId('cal-embed')).toHaveAttribute('data-state', 'ready')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByText('Wczytywanie kalendarza rezerwacji…')).not.toBeInTheDocument()
  })

  it('pokazuje treść zapasową, gdy kalendarz nie wczyta się w czasie', async () => {
    render(<CalEmbed calLink="kancelaria" fallback={<p>Zapasowy kontakt</p>} timeoutMs={1000} />)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500)
    })
    expect(screen.getByText('Zapasowy kontakt')).toBeInTheDocument()
    expect(screen.queryByTestId('cal-embed')).not.toBeInTheDocument()
  })

  it('pokazuje treść zapasową po zdarzeniu linkFailed', async () => {
    render(<CalEmbed calLink="kancelaria" fallback={<p>Zapasowy kontakt</p>} />)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    const failedCall = calApi.mock.calls.find(
      ([command, options]) => command === 'on' && options.action === 'linkFailed',
    )
    act(() => failedCall?.[1].callback())
    expect(screen.getByText('Zapasowy kontakt')).toBeInTheDocument()
  })
})

describe('disableFrameScrolling', () => {
  it('wyłącza przewijanie w ramce Cal.com, także dodanej później', async () => {
    const container = document.createElement('div')
    container.append(document.createElement('iframe'))
    const stop = disableFrameScrolling(container)
    expect(container.querySelector('iframe')).toHaveAttribute('scrolling', 'no')
    const later = document.createElement('iframe')
    container.append(later)
    await Promise.resolve()
    expect(later).toHaveAttribute('scrolling', 'no')
    stop()
  })
})
