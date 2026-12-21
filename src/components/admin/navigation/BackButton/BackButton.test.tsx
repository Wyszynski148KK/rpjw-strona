import { fireEvent, render, screen } from '@testing-library/react'

import { BackButton } from './BackButton'
import { getBackTarget } from './getBackTarget'

const router = { back: vi.fn(), push: vi.fn() }
const location = { section: '/collections/posts/12' }

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/hooks/useAdminSection', () => ({
  useAdminSection: () => ({ adminRoute: '/admin', section: location.section }),
}))

describe('getBackTarget', () => {
  it.each([
    ['/collections/posts/12/versions', '/collections/posts/12'],
    ['/collections/posts/12', '/collections/posts'],
    ['/collections/posts', ''],
    ['/globals/site-settings', ''],
    ['/account', ''],
  ])('z %s wraca do „%s”', (section, expected) => {
    expect(getBackTarget(section)).toBe(expected)
  })
})

describe('BackButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    location.section = '/collections/posts/12'
  })

  afterEach(() => vi.restoreAllMocks())

  it('cofa w historii przeglądarki', () => {
    vi.spyOn(window.history, 'length', 'get').mockReturnValue(3)
    render(<BackButton className="adm-back" />)
    fireEvent.click(screen.getByRole('button', { name: '← Wstecz' }))
    expect(router.back).toHaveBeenCalled()
  })

  it('bez historii otwiera listę sekcji', () => {
    vi.spyOn(window.history, 'length', 'get').mockReturnValue(1)
    render(<BackButton className="adm-back" />)
    fireEvent.click(screen.getByRole('button', { name: '← Wstecz' }))
    expect(router.push).toHaveBeenCalledWith('/admin/collections/posts')
  })

  it('na pulpicie nie ma przycisku', () => {
    location.section = ''
    const { container } = render(<BackButton className="adm-back" />)
    expect(container).toBeEmptyDOMElement()
  })
})
