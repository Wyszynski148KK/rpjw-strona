import { render, screen } from '@testing-library/react'

import { PageHeader } from './PageHeader'

const breadcrumbs = [
  { label: 'Strona główna', href: '/' },
  { label: 'Oferta', href: '/oferta' },
]

describe('PageHeader', () => {
  it('jeden H1, okruszki z bieżącą stroną i dane strukturalne', () => {
    const { container } = render(
      <PageHeader
        title="Oferta"
        eyebrow="Formy współpracy"
        lead={<p>Opis</p>}
        breadcrumbs={breadcrumbs}
      />,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('navigation', { name: 'Okruszki' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Strona główna' })).toHaveAttribute('href', '/')
    expect(container.querySelector('[aria-current="page"]')).toHaveTextContent('Oferta')
    expect(container.querySelector('script[type="application/ld+json"]')?.innerHTML).toContain(
      'BreadcrumbList',
    )
  })

  it('wariant ze zdjęciem i ikoną', () => {
    const { container } = render(
      <PageHeader
        title="Umowy"
        icon="umowy"
        breadcrumbs={breadcrumbs}
        photo={{
          image: { src: '/api/media/file/a.webp', alt: 'Portret', width: 800, height: 1000 },
        }}
      />,
    )
    expect(screen.getByRole('img', { name: 'Portret' })).toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeNull()
  })
})
