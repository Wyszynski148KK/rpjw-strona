import { render, screen } from '@testing-library/react'

import { Dock } from './Dock'

describe('Dock', () => {
  it('łączy przycisk „do góry” z dolnym paskiem akcji', () => {
    render(<Dock phone="+48 500 600 700" cta={null} />)
    expect(screen.getByRole('link', { name: 'Przewiń do góry' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Zadzwoń' })).toBeInTheDocument()
  })
})
