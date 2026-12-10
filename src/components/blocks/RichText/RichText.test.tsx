import { render, screen } from '@testing-library/react'

import { RichText } from './RichText'

import type { RichTextValue } from './RichText'

const base = { direction: 'ltr', format: '', indent: 0, version: 1 } as const

function text(value: string) {
  return { type: 'text', text: value, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }
}

function doc(...children: RichTextValue['root']['children']): RichTextValue {
  return { root: { ...base, type: 'root', children } }
}

describe('RichText', () => {
  it('renderuje akapity i linki jako <a href>', () => {
    render(
      <RichText
        data={doc(
          { ...base, type: 'paragraph', children: [text('Zobacz ')] },
          {
            ...base,
            type: 'paragraph',
            children: [
              {
                ...base,
                type: 'link',
                fields: { linkType: 'custom', url: '/regulamin', newTab: false },
                children: [text('regulamin')],
              },
            ],
          },
        )}
      />,
    )
    expect(screen.getByText('Zobacz')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'regulamin' })).toHaveAttribute('href', '/regulamin')
  })

  it('link wewnętrzny prowadzi do ścieżki dokumentu', () => {
    render(
      <RichText
        data={doc({
          ...base,
          type: 'paragraph',
          children: [
            {
              ...base,
              type: 'link',
              fields: {
                linkType: 'internal',
                doc: { relationTo: 'specializations', value: { id: 1, slug: 'umowy' } },
              },
              children: [text('Umowy')],
            },
          ],
        })}
      />,
    )
    expect(screen.getByRole('link', { name: 'Umowy' })).toHaveAttribute(
      'href',
      '/specjalizacje/umowy',
    )
  })

  it('nic nie renderuje dla pustej treści', () => {
    const { container } = render(<RichText data={null} />)
    expect(container).toBeEmptyDOMElement()
  })
})
