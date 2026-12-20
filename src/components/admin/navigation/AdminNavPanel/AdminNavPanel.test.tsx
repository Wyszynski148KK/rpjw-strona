import { fireEvent, render, screen, within } from '@testing-library/react'

import { getNavGroups } from '../navGroups'
import { AdminNavPanel } from './AdminNavPanel'

import type { AnchorHTMLAttributes } from 'react'

const location = { section: '/collections/posts/4' }

vi.mock('next/navigation', () => ({ useRouter: () => ({ back: vi.fn(), push: vi.fn() }) }))
vi.mock('@/hooks/useAdminSection', () => ({
  useAdminSection: () => ({ adminRoute: '/admin', section: location.section }),
}))
vi.mock('@payloadcms/ui', () => ({
  Link: ({
    children,
    prefetch: _prefetch,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) => (
    <a {...props}>{children}</a>
  ),
}))

describe('AdminNavPanel', () => {
  beforeEach(() => {
    location.section = '/collections/posts/4'
  })

  it('zaznacza bieżącą sekcję i pokazuje licznik nowych zapytań', () => {
    render(<AdminNavPanel groups={getNavGroups('admin', 2)} />)
    const nav = screen.getByRole('navigation', { name: 'Sekcje panelu' })
    expect(within(nav).getByRole('link', { name: 'Blog – wpisy' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: /Zapytania/ })).toHaveTextContent('2 nowe')
    expect(within(nav).getByRole('link', { name: 'Wyloguj' })).toHaveAttribute(
      'href',
      '/admin/logout',
    )
  })

  it('przycisk Menu rozwija i zwija nawigację, Escape zamyka', () => {
    render(<AdminNavPanel groups={getNavGroups('admin', 0)} />)
    const toggle = screen.getByRole('button', { name: 'Menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Zamknij menu' })).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
})
