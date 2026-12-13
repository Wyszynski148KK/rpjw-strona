import { render, screen } from '@testing-library/react'

import { FramedPhoto } from './FramedPhoto'

describe('FramedPhoto', () => {
  it('renderuje zdjęcie z opisowym alt', () => {
    render(
      <FramedPhoto
        image={{
          src: '/brand/portret.webp',
          alt: 'Radca prawny Jerzy Wyszyński',
          width: 1040,
          height: 1300,
        }}
        priority
      />,
    )
    expect(screen.getByRole('img', { name: 'Radca prawny Jerzy Wyszyński' })).toBeInTheDocument()
  })

  it('bez zdjęcia pokazuje dekoracyjny placeholder', () => {
    const { container } = render(
      <FramedPhoto side="left" placeholderTitle="Zdjęcie" placeholder="Miejsce na zdjęcie" />,
    )
    const frame = container.firstElementChild
    expect(frame).toHaveAttribute('aria-hidden', 'true')
    expect(frame?.className).toContain('left')
    expect(screen.getByText('Miejsce na zdjęcie')).toBeInTheDocument()
  })
})
