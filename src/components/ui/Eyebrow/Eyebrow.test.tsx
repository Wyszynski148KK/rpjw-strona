import { render, screen } from '@testing-library/react'

import { Eyebrow } from './Eyebrow'

describe('Eyebrow', () => {
  it('renderuje akapit z klasą eyebrow', () => {
    render(<Eyebrow>Formy współpracy</Eyebrow>)
    const element = screen.getByText('Formy współpracy')
    expect(element.tagName).toBe('P')
    expect(element).toHaveClass('eyebrow')
  })

  it('może być spanem', () => {
    render(<Eyebrow as="span">Kontakt</Eyebrow>)
    expect(screen.getByText('Kontakt').tagName).toBe('SPAN')
  })
})
