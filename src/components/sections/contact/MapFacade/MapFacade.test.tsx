import { act, fireEvent, render, screen } from '@testing-library/react'

import { resetConsentSnapshot, updateConsent } from '@/lib/consent'

import { MapFacade, mapProviderNote } from './MapFacade'
import { getDirectionsUrl, getMapEmbedUrl } from './mapUrls'

const address = 'ul. Testowa 1, 40-001 Katowice'
const location = { latitude: 50.26, longitude: 19.02 }
const embedUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12'

beforeEach(() => {
  window.localStorage.clear()
  resetConsentSnapshot()
})

describe('MapFacade', () => {
  it('bez zgody pokazuje zaślepkę z informacją o Google i nie ładuje mapy', () => {
    const { container } = render(
      <MapFacade embedUrl={embedUrl} location={location} address={address} />,
    )
    expect(container.querySelector('iframe')).toBeNull()
    expect(screen.getByText(mapProviderNote)).toBeInTheDocument()
    expect(screen.getByText(address)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Wyznacz trasę' })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/dir/?api=1&destination=50.26%2C19.02',
    )
  })

  it('po kliknięciu „Pokaż mapę” ładuje mapę z ustawień i przenosi na nią fokus', () => {
    render(<MapFacade embedUrl={embedUrl} location={location} address={address} />)
    fireEvent.click(screen.getByRole('button', { name: 'Pokaż mapę' }))
    const frame = screen.getByTitle('Mapa dojazdu do kancelarii')
    expect(frame).toHaveAttribute('src', embedUrl)
    expect(frame).toHaveAttribute('loading', 'lazy')
    expect(frame).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
    expect(frame).toHaveAttribute('allowfullscreen')
    expect(frame).toHaveFocus()
    expect(screen.getByRole('link', { name: 'Wyznacz trasę' })).toBeInTheDocument()
  })

  it('ze zgodą na treści zewnętrzne ładuje mapę od razu', () => {
    updateConsent({ externalMedia: true })
    render(<MapFacade embedUrl={embedUrl} location={location} address={address} />)
    expect(screen.getByTitle('Mapa dojazdu do kancelarii')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pokaż mapę' })).not.toBeInTheDocument()
  })

  it('ładuje mapę, gdy zgoda zostanie udzielona po wejściu na stronę', () => {
    render(<MapFacade embedUrl={embedUrl} location={location} address={address} />)
    act(() => {
      updateConsent({ externalMedia: true })
    })
    expect(screen.getByTitle('Mapa dojazdu do kancelarii')).toBeInTheDocument()
  })
})

describe('mapUrls', () => {
  it('bez linku z ustawień buduje mapę ze współrzędnych albo z adresu', () => {
    expect(getMapEmbedUrl({ embedUrl: null, location, address })).toBe(
      'https://www.google.com/maps?q=50.26%2C19.02&z=16&output=embed',
    )
    expect(getMapEmbedUrl({ embedUrl: null, location: null, address })).toContain(
      'q=ul.%20Testowa%201%2C%2040-001%20Katowice',
    )
  })

  it('trasa bez współrzędnych prowadzi po adresie', () => {
    expect(getDirectionsUrl(null, address)).toContain(
      'destination=ul.%20Testowa%201%2C%2040-001%20Katowice',
    )
  })
})
