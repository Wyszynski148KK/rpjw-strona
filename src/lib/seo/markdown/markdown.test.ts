import {
  heading,
  linkNode,
  list,
  paragraph,
  paragraphNode,
  quote,
  richText,
  table,
  textNode,
} from '@/payload/seed/lexical'

import { lexicalToMarkdown } from '.'
import { bulletList, joinInline, section } from './parts'

import type { RichTextValue } from '@/lib/utils/readingStats'

const toMarkdown = (...nodes: Parameters<typeof richText>) =>
  lexicalToMarkdown(richText(...nodes) as unknown as RichTextValue)

describe('lexicalToMarkdown', () => {
  it('zamienia śródtytuły, listy, cytaty i tabele', () => {
    expect(
      toMarkdown(
        heading('h2', 'Termin'),
        paragraph('Masz dwa tygodnie.'),
        list('bullet', [['Nakaz'], ['Koperta']]),
        list('number', [['Pierwszy'], ['Drugi']]),
        quote('Cytat'),
        table([
          ['Pismo', 'Termin'],
          ['Sprzeciw', '14 dni'],
        ]),
      ),
    ).toBe(
      [
        '## Termin',
        'Masz dwa tygodnie.',
        '- Nakaz\n- Koperta',
        '1. Pierwszy\n2. Drugi',
        '> Cytat',
        '| Pismo | Termin |\n| --- | --- |\n| Sprzeciw | 14 dni |',
      ].join('\n\n'),
    )
  })

  it('zachowuje pogrubienie i zamienia linki wewnętrzne na pełne adresy', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl')
    expect(
      toMarkdown(
        paragraphNode([
          textNode('Ważne: ', { bold: true }),
          linkNode('/oferta', [textNode('oferta')]),
        ]),
      ),
    ).toBe('**Ważne:** [oferta](https://rpjw.pl/oferta)')
    vi.unstubAllEnvs()
  })

  it('zwraca pusty tekst dla pustej treści', () => {
    expect(lexicalToMarkdown(null)).toBe('')
  })
})

describe('części dokumentu', () => {
  it('pomija puste teksty i teksty do uzupełnienia', () => {
    expect(bulletList(['A', null, '[DO UZUPEŁNIENIA PRZEZ KLIENTA]'])).toBe('- A')
    expect(joinInline(['A', '', 'B'])).toBe('A – B')
    expect(section('Dokumenty', 2, [bulletList(['[DO UZUPEŁNIENIA]'])])).toBeNull()
  })
})
