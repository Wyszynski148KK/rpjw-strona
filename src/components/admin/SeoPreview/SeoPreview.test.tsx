import { fireEvent, render, screen } from '@testing-library/react'

import { buildPreviewUrl, cutDescription, SeoPreview } from './SeoPreview'

const state = {
  collectionSlug: 'specializations',
  fields: {} as Record<string, { value: unknown }>,
}

vi.mock('@payloadcms/ui', () => ({
  useDocumentInfo: () => ({ collectionSlug: state.collectionSlug }),
  useFormFields: (selector: (context: [Record<string, { value: unknown }>]) => unknown) =>
    selector([state.fields]),
}))

describe('SeoPreview', () => {
  beforeEach(() => vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl'))
  afterEach(() => vi.unstubAllEnvs())

  it('buduje adres jak w wynikach Google', () => {
    expect(buildPreviewUrl('specializations', 'umowy')).toBe('rpjw.pl › specjalizacje › umowy')
    expect(buildPreviewUrl('pages', 'strona-glowna')).toBe('rpjw.pl')
    expect(buildPreviewUrl('pages', 'kontakt')).toBe('rpjw.pl › kontakt')
    expect(buildPreviewUrl('users', 'x')).toBe('rpjw.pl')
  })

  it('pokazuje tytuł, opis i adres z formularza', () => {
    state.fields = {
      'meta.title': { value: 'Umowy – radca prawny Jerzy Wyszyński' },
      'meta.description': { value: 'Pomagam przygotować umowę.' },
      slug: { value: 'umowy' },
    }
    render(<SeoPreview />)
    expect(screen.getByRole('region', { name: 'Podgląd wyniku w Google' })).toBeInTheDocument()
    expect(screen.getByText('Umowy – radca prawny Jerzy Wyszyński')).toBeInTheDocument()
    expect(screen.getByText('Pomagam przygotować umowę.')).toBeInTheDocument()
    expect(screen.getByText('rpjw.pl › specjalizacje › umowy')).toBeInTheDocument()
  })

  it('przy pustych polach informuje o automatycznym uzupełnieniu', () => {
    state.fields = {}
    render(<SeoPreview />)
    expect(screen.getByText('Tytuł uzupełni się automatycznie przy zapisie')).toBeInTheDocument()
    expect(screen.getByText('Opis uzupełni się automatycznie przy zapisie.')).toBeInTheDocument()
  })

  it('w widoku Mobile skraca opis', () => {
    state.fields = { 'meta.description': { value: 'a'.repeat(140) } }
    render(<SeoPreview />)
    expect(screen.getByText('a'.repeat(140))).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Mobile' }))
    expect(screen.getByText(`${'a'.repeat(118)}…`)).toBeInTheDocument()
    expect(cutDescription('krótki', 118)).toBe('krótki')
  })
})
