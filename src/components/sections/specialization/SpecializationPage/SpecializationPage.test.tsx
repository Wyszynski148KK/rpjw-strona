import { render, screen } from '@testing-library/react'

import { SpecializationPage } from './SpecializationPage'
import { blockDataFixture } from '../../../../../tests/fixtures/blockData'

import type { Specialization } from '@/types/payload-types'

const specialization: Specialization = {
  id: 9,
  name: 'Spory z bankami',
  slug: 'spory-z-bankami',
  icon: 'spory-z-bankami',
  shortDescription: 'Krótko.',
  lead: 'Reprezentuję Cię w sporach z bankami.',
  help: [{ text: 'Kredyty frankowe' }],
  faq: [{ question: 'Ile trwa sprawa?', answer: 'Zwykle rok.' }],
  updatedAt: '',
  createdAt: '',
}

describe('SpecializationPage', () => {
  it('H1, okruszki, CTA do rezerwacji, aside i powiązane treści', () => {
    const { container } = render(
      <SpecializationPage
        specialization={specialization}
        related={blockDataFixture.specializations}
        posts={blockDataFixture.latestPosts}
        site={blockDataFixture.site}
      />,
    )
    expect(
      screen.getAllByRole('heading', { level: 1 }).map((heading) => heading.textContent),
    ).toEqual(['Spory z\u00A0bankami'])
    expect(screen.getByRole('link', { name: 'Specjalizacje' })).toHaveAttribute(
      'href',
      '/specjalizacje',
    )
    expect(
      screen.getByRole('heading', { name: 'Umów spotkanie w tej sprawie' }),
    ).toBeInTheDocument()
    const bookingLinks = screen.getAllByRole('link', { name: 'Umów spotkanie' })
    expect(bookingLinks).toHaveLength(2)
    bookingLinks.forEach((link) =>
      expect(link).toHaveAttribute('href', '/umow-spotkanie?temat=Spory%20z%20bankami'),
    )
    expect(screen.getByRole('complementary', { name: 'Szybki kontakt' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Powiązane specjalizacje' })).toBeInTheDocument()
    const types = Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map(
      (script) => JSON.parse(script.innerHTML)['@type'],
    )
    expect(types).toEqual(expect.arrayContaining(['BreadcrumbList', 'FAQPage', 'Service']))
  })
})
