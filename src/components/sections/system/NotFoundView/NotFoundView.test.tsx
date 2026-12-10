import { render, screen } from '@testing-library/react'

import { NotFoundView } from './NotFoundView'

describe('NotFoundView', () => {
  it('jeden H1 i linki do najważniejszych stron', () => {
    render(<NotFoundView />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Umów spotkanie' })).toHaveAttribute(
      'href',
      '/umow-spotkanie',
    )
    expect(screen.getByRole('link', { name: 'Specjalizacje' })).toHaveAttribute(
      'href',
      '/specjalizacje',
    )
  })
})
