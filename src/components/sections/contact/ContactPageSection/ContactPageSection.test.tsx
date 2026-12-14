import { render, screen, within } from '@testing-library/react'

import { ContactPageSection } from './ContactPageSection'
import { blockDataFixture } from '../../../../../tests/fixtures/blockData'

vi.mock('@/app/(frontend)/kontakt/actions', () => ({ submitContactForm: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

const site = blockDataFixture.site

describe('ContactPageSection', () => {
  it('dane kancelarii pochodzą z ustawień', () => {
    render(
      <ContactPageSection site={site} topics={['Umowy', 'Inna sprawa']} turnstileSiteKey={null} />,
    )
    expect(screen.getByRole('link', { name: /Telefon/ })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
    expect(screen.getByRole('link', { name: /E-mail/ })).toHaveAttribute(
      'href',
      'mailto:biuro@example.pl',
    )
    const address = screen.getByText(site.contact.officeName).closest('address')!
    expect(within(address).getByText(/ul\. Testowa 1\/2/)).toBeInTheDocument()
  })

  it('mapa czeka na kliknięcie, a „Wyznacz trasę” prowadzi do Google Maps', () => {
    render(<ContactPageSection site={site} topics={[]} turnstileSiteKey={null} />)
    expect(screen.getByRole('button', { name: 'Pokaż mapę' })).toBeInTheDocument()
    expect(document.querySelector('iframe')).toBeNull()
    expect(screen.getByRole('link', { name: 'Wyznacz trasę' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/www\.google\.com\/maps\/dir\//),
    )
  })

  it('zawiera pełny formularz z tematami', () => {
    render(
      <ContactPageSection site={site} topics={['Umowy', 'Inna sprawa']} turnstileSiteKey={null} />,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Napisz wiadomość' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Inna sprawa' })).toBeInTheDocument()
  })
})
