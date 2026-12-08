import { fireEvent, render, screen } from '@testing-library/react'

import { buildSlugPreview, SlugField } from './SlugField'

import type { SlugFieldProps } from './SlugField'

const setValue = vi.fn()
const state = { value: '' as string | undefined, source: 'Spory z firmami pożyczkowymi' }

vi.mock('@payloadcms/ui', () => ({
  useField: () => ({ value: state.value, setValue, showError: false }),
  useFormFields: (selector: (context: [Record<string, { value: string }>]) => unknown) =>
    selector([{ name: { value: state.source } }]),
  FieldLabel: ({ label, htmlFor }: { label: string; htmlFor: string }) => (
    <label htmlFor={htmlFor}>{label}</label>
  ),
  FieldError: () => null,
  FieldDescription: ({ description }: { description: string }) => <p>{description}</p>,
  Button: ({ children, onClick }: { children: string; onClick: () => void }) => (
    <button type="button" onClick={onClick}>
      {children}
    </button>
  ),
}))

const props = {
  path: 'slug',
  field: { name: 'slug', label: 'Adres (slug)', type: 'text', admin: { description: 'Opis pola' } },
  sourceField: 'name',
  urlPrefix: '/specjalizacje/',
} as unknown as SlugFieldProps

describe('SlugField', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl')
  })

  afterEach(() => vi.unstubAllEnvs())

  it('dla nowego dokumentu tworzy slug z nazwy bez polskich znaków', () => {
    state.value = ''
    render(<SlugField {...props} />)
    expect(setValue).toHaveBeenCalledWith('spory-z-firmami-pozyczkowymi')
  })

  it('pokazuje podgląd adresu i pozwala przejść do edycji ręcznej', () => {
    state.value = 'umowy'
    render(<SlugField {...props} />)
    expect(screen.getByText('rpjw.pl/specjalizacje/umowy')).toBeInTheDocument()
    expect(screen.getByLabelText('Adres (slug)')).not.toHaveAttribute('readonly')
    fireEvent.click(screen.getByRole('button', { name: 'Twórz z tytułu' }))
    expect(screen.getByRole('button', { name: 'Edytuj ręcznie' })).toBeInTheDocument()
  })
})

describe('buildSlugPreview', () => {
  it('łączy domenę, prefiks i slug', () => {
    expect(buildSlugPreview('rpjw.pl', '/blog/', 'zachowek')).toBe('rpjw.pl/blog/zachowek')
    expect(buildSlugPreview('rpjw.pl', '/', undefined)).toBe('rpjw.pl/…')
  })
})
