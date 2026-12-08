import { render, screen } from '@testing-library/react'

import { CheckList } from './CheckList'

describe('CheckList', () => {
  it('renderuje listę z dekoracyjnymi ikonami', () => {
    render(<CheckList items={['Przygotowanie pism procesowych', 'Reprezentacja na rozprawach']} />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0].querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('list').tagName).toBe('UL')
  })

  it('może być listą numerowaną z inną ikoną', () => {
    render(<CheckList items={['Umowa']} icon="document" ordered compact />)
    expect(screen.getByRole('list').tagName).toBe('OL')
    expect(screen.getByRole('listitem').querySelector('svg')).toHaveAttribute('data-icon', 'document')
  })
})
