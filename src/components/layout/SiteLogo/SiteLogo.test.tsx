import { render, screen } from '@testing-library/react'

import { SiteLogo, siteLogoAlt } from './SiteLogo'

describe('SiteLogo', () => {
  it('renderuje logo z opisowym tekstem alternatywnym i wymiarami', () => {
    render(<SiteLogo width={241} height={40} />)
    const image = screen.getByRole('img', { name: siteLogoAlt })
    expect(image).toHaveAttribute('width', '241')
    expect(image).toHaveAttribute('height', '40')
  })
  it('domyślnie ładuje leniwie, a z loading="eager" od razu', () => {
    const { rerender } = render(<SiteLogo width={157} height={26} />)
    expect(screen.getByRole('img', { name: siteLogoAlt })).toHaveAttribute('loading', 'lazy')
    rerender(<SiteLogo width={157} height={26} loading="eager" />)
    expect(screen.getByRole('img', { name: siteLogoAlt })).toHaveAttribute('loading', 'eager')
  })
})
