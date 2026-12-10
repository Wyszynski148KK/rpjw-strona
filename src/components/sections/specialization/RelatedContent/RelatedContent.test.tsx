import { render, screen } from '@testing-library/react'

import { RelatedContent } from './RelatedContent'
import { blockDataFixture } from '../../../../../tests/fixtures/blockData'

describe('RelatedContent', () => {
  it('linkuje do powiązanych specjalizacji i wpisów', () => {
    render(
      <RelatedContent
        specializations={blockDataFixture.specializations}
        posts={blockDataFixture.latestPosts}
      />,
    )
    expect(
      screen.getByRole('heading', { level: 2, name: 'Powiązane specjalizacje' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Umowy/ })).toHaveAttribute(
      'href',
      '/specjalizacje/umowy',
    )
    expect(
      screen.getByRole('heading', { level: 2, name: 'Powiązane wpisy z bloga' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Sankcja kredytu darmowego/ })).toHaveAttribute(
      'href',
      '/blog/sankcja-kredytu-darmowego',
    )
  })

  it('bez wpisów ukrywa sekcję wpisów, a bez niczego całość', () => {
    const { rerender, container } = render(
      <RelatedContent specializations={blockDataFixture.specializations} posts={[]} />,
    )
    expect(screen.queryByText('Powiązane wpisy z bloga')).not.toBeInTheDocument()
    rerender(<RelatedContent specializations={[]} posts={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
