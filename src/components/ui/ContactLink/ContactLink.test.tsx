import { render, screen } from '@testing-library/react'

import { ContactLink } from './ContactLink'

describe('ContactLink', () => {
  it('buduje link tel: ze sformatowanym numerem', () => {
    render(<ContactLink type="phone" value="531455995" withCountryCode />)
    expect(screen.getByRole('link', { name: '+48 531 455 995' })).toHaveAttribute('href', 'tel:+48531455995')
  })

  it('buduje link mailto: z tematem', () => {
    render(<ContactLink type="email" value="kancelaria@example.pl" subject="Zapytanie" showIcon={false} />)
    const link = screen.getByRole('link', { name: 'kancelaria@example.pl' })
    expect(link).toHaveAttribute('href', 'mailto:kancelaria@example.pl?subject=Zapytanie')
    expect(link.querySelector('svg')).toBeNull()
  })
})
