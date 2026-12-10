import { render, screen } from '@testing-library/react'

import { DraftBanner } from './DraftBanner'

vi.mock('next/navigation', () => ({ usePathname: () => '/oferta' }))

describe('DraftBanner', () => {
  it('link kończący podgląd wraca na bieżącą stronę', () => {
    render(<DraftBanner />)
    expect(screen.getByRole('link', { name: 'Zakończ podgląd' })).toHaveAttribute(
      'href',
      '/next/exit-preview?path=%2Foferta',
    )
  })
})
