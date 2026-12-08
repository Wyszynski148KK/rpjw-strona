import { render, screen } from '@testing-library/react'

import { siteLogoAlt } from '@/components/layout/SiteLogo'

import { TopBar } from './TopBar'

describe('TopBar', () => {
  it('pokazuje logo prowadzące na stronę główną i jest kotwicą „do góry”', () => {
    const { container } = render(<TopBar />)
    expect(screen.getByRole('link', { name: siteLogoAlt })).toHaveAttribute('href', '/')
    expect(container.querySelector('#top')).not.toBeNull()
  })
})
