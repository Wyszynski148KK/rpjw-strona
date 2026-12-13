import { act, fireEvent, render, screen } from '@testing-library/react'

import { TableOfContents } from './TableOfContents'

import type { PostHeading } from '@/lib/blog'

const headings: PostHeading[] = [
  { id: 'czym-jest', text: 'Czym jest sankcja', level: 2 },
  { id: 'kiedy', text: 'Kiedy można skorzystać', level: 2 },
  { id: 'umowy', text: 'Jakie umowy sprawdzić', level: 3 },
]

type ObserverCallback = (entries: Partial<IntersectionObserverEntry>[]) => void

let observerCallback: ObserverCallback | null = null

describe('TableOfContents', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'IntersectionObserver',
      vi.fn(function (this: unknown, callback: ObserverCallback) {
        observerCallback = callback
        return { observe: vi.fn(), disconnect: vi.fn() }
      }),
    )
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    observerCallback = null
  })

  it('zawiera linki do sekcji wpisu (H2 i H3) w kolejności', () => {
    render(<TableOfContents headings={headings} />)
    const links = screen.getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#czym-jest',
      '#kiedy',
      '#umowy',
    ])
    expect(screen.getByRole('complementary', { name: 'Spis treści' })).toBeInTheDocument()
  })

  it('jak w projekcie jest zawsze rozwinięty, także na telefonie', () => {
    render(<TableOfContents headings={headings} />)
    expect(screen.getByText('Spis treści')).toBeVisible()
    expect(screen.getAllByRole('link')).toHaveLength(3)
  })

  it('płynnie przewija do sekcji po kliknięciu linku', () => {
    document.body.insertAdjacentHTML('beforeend', '<h2 id="kiedy-scroll"></h2>')
    const target = document.getElementById('kiedy-scroll') as HTMLElement
    target.scrollIntoView = vi.fn()
    render(
      <TableOfContents
        headings={[...headings, { id: 'kiedy-scroll', text: 'Przewiń', level: 2 }]}
      />,
    )
    fireEvent.click(screen.getByRole('link', { name: 'Przewiń' }))
    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(window.location.hash).toBe('#kiedy-scroll')
  })

  it('podświetla aktywną sekcję', () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<h2 id="czym-jest"></h2><h2 id="kiedy"></h2><h3 id="umowy"></h3>',
    )
    render(<TableOfContents headings={headings} />)
    act(() =>
      observerCallback?.([
        {
          isIntersecting: true,
          target: document.getElementById('kiedy') as Element,
          boundingClientRect: { top: 10 } as DOMRectReadOnly,
        },
      ]),
    )
    expect(screen.getByRole('link', { name: 'Kiedy można skorzystać' })).toHaveAttribute(
      'aria-current',
      'location',
    )
  })

  it('nie pokazuje się przy mniej niż dwóch nagłówkach', () => {
    const { container } = render(<TableOfContents headings={headings.slice(0, 1)} />)
    expect(container).toBeEmptyDOMElement()
  })
})
