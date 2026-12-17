import { render, screen } from '@testing-library/react'

import { withHeadingIds } from '@/lib/blog'
import {
  elementBase,
  heading,
  linkNode,
  paragraph,
  quote,
  richText,
  table,
  textNode,
} from '@/payload/seed/lexical'

import { contentTableLabel } from './ContentTable'
import { PostContent } from './PostContent'

import type { RichTextValue } from '@/components/blocks/RichText'

function asContent(value: unknown): RichTextValue {
  return value as RichTextValue
}

const media = {
  id: 7,
  alt: 'Umowa kredytu na biurku',
  url: '/api/media/file/umowa.jpg',
  width: 1600,
  height: 900,
  mimeType: 'image/jpeg',
  filename: 'umowa.jpg',
  updatedAt: '2026-11-12T10:00:00.000Z',
  createdAt: '2026-11-12T10:00:00.000Z',
}

describe('PostContent', () => {
  it('renderuje zajawkę jako lead i nagłówki z identyfikatorami', () => {
    const { content } = withHeadingIds(
      richText(heading('h2', 'Czym jest sankcja'), paragraph('Akapit.'), heading('h3', 'Termin')),
    )
    render(<PostContent content={asContent(content)} lead="Zajawka wpisu." />)
    expect(screen.getByText('Zajawka wpisu.')).toHaveClass('lead')
    expect(screen.getByRole('heading', { level: 2, name: 'Czym jest sankcja' })).toHaveAttribute(
      'id',
      'czym-jest-sankcja',
    )
    expect(screen.getByRole('heading', { level: 3, name: 'Termin' })).toHaveAttribute(
      'id',
      'termin',
    )
  })

  it('renderuje linki jako zwykłe odnośniki a i cytaty jako blockquote', () => {
    const content = richText(
      paragraph('Zobacz ', { text: 'ustawę', href: 'https://isap.sejm.gov.pl', newTab: true }, '.'),
      {
        ...paragraph(),
        children: [linkNode('/specjalizacje/spory-z-bankami', [textNode('spory z bankami')])],
      },
      quote('Cytat z orzeczenia.'),
    )
    const { container } = render(<PostContent content={asContent(content)} />)
    const external = screen.getByRole('link', { name: 'ustawę' })
    expect(external).toHaveAttribute('href', 'https://isap.sejm.gov.pl')
    expect(external).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByRole('link', { name: 'spory z\u00A0bankami' })).toHaveAttribute(
      'href',
      '/specjalizacje/spory-z-bankami',
    )
    expect(container.querySelector('blockquote')).toHaveTextContent('Cytat z orzeczenia.')
  })

  it('renderuje obraz z treści przez next/image z opisem', () => {
    const content = richText({
      ...elementBase,
      type: 'upload',
      relationTo: 'media',
      value: media,
      fields: { caption: 'Podpis zdjęcia' },
    })
    render(<PostContent content={asContent(content)} />)
    const image = screen.getByRole('img', { name: 'Umowa kredytu na biurku' })
    expect(image.getAttribute('src')).toContain('umowa.jpg')
    expect(screen.getByText('Podpis zdjęcia').tagName).toBe('FIGCAPTION')
  })

  it('opakowuje tabelę w przewijany region dostępny z klawiatury', () => {
    const content = richText(
      table([
        ['Opłata', 'Kwota'],
        ['Wpis od pozwu', '1000 zł'],
      ]),
    )
    render(<PostContent content={asContent(content)} />)
    const region = screen.getByRole('region', { name: contentTableLabel })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region.querySelector('table')).not.toBeNull()
    expect(screen.getByRole('columnheader', { name: 'Opłata' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '1000\u00A0zł' })).toBeInTheDocument()
  })

  it('bez treści pokazuje tylko lead', () => {
    render(<PostContent content={null} lead="Sama zajawka." />)
    expect(screen.getByText('Sama zajawka.')).toBeInTheDocument()
  })
})
