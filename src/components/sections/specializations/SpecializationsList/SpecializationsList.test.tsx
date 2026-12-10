import { render, screen } from '@testing-library/react'

import { SpecializationsList } from './SpecializationsList'
import { blockDataFixture } from '../../../../../tests/fixtures/blockData'

describe('SpecializationsList', () => {
  it('kafelki jako H2 z linkami do specjalizacji', () => {
    render(<SpecializationsList items={blockDataFixture.specializations} />)
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Spory z bankami', 'Umowy'])
    expect(screen.getByRole('link', { name: /Spory z bankami/ })).toHaveAttribute(
      'href',
      '/specjalizacje/spory-z-bankami',
    )
  })
})
