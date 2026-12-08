import { render } from '@testing-library/react'

import { IconCircle } from './IconCircle'

describe('IconCircle', () => {
  it('opakowuje dekoracyjną ikonę w kółko', () => {
    const { container } = render(<IconCircle name="spory-z-bankami" />)
    const circle = container.firstElementChild
    expect(circle?.className).toContain('circle')
    expect(circle?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(circle?.querySelector('svg')).toHaveAttribute('width', '22')
  })

  it('obsługuje rozmiar i status', () => {
    const { container } = render(<IconCircle name="check" size="lg" status="success" />)
    const circle = container.firstElementChild
    expect(circle?.className).toContain('lg')
    expect(circle?.className).toContain('success')
  })
})
