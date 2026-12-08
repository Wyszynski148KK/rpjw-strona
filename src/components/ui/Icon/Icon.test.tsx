import { render, screen } from '@testing-library/react'

import { Icon } from './Icon'
import { iconNames, specializationIconNames } from './icons'

describe('Icon', () => {
  it('jest domyślnie ukryta przed czytnikami ekranu', () => {
    const { container } = render(<Icon name="phone" />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
    expect(svg).toHaveAttribute('stroke-width', '1.6')
    expect(svg).toHaveAttribute('width', '22')
  })

  it('z etykietą ma rolę img i nazwę', () => {
    render(<Icon name="mail" label="E-mail" size={16} />)
    expect(screen.getByRole('img', { name: 'E-mail' })).toHaveAttribute('width', '16')
  })

  it('zawiera 12 ikon specjalizacji', () => {
    expect(specializationIconNames).toHaveLength(12)
    expect(specializationIconNames).toContain('wpisy-krd-big-infomonitor')
  })

  it.each(iconNames)('ikona %s renderuje kształt', (name) => {
    const { container } = render(<Icon name={name} />)
    expect(container.querySelector('svg')?.childElementCount).toBeGreaterThan(0)
  })
})
