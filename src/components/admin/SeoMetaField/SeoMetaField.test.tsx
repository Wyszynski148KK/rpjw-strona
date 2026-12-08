import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { describeLength, getLengthStatus } from './getLengthStatus'
import { SeoMetaField } from './SeoMetaField'

import type { SeoMetaFieldProps } from './SeoMetaField'

const setValue = vi.fn()
const toastError = vi.fn()
const state = { value: 'Umowy' as string | undefined }

vi.mock('@payloadcms/ui', () => ({
  useField: () => ({ value: state.value, setValue, showError: false }),
  useForm: () => ({ getData: () => ({ name: 'Umowy', lead: 'Lead' }) }),
  useDocumentInfo: () => ({ collectionSlug: 'specializations' }),
  toast: { error: (message: string) => toastError(message) },
  FieldLabel: ({ label, htmlFor }: { label: string; htmlFor: string }) => (
    <label htmlFor={htmlFor}>{label}</label>
  ),
  FieldError: () => null,
  FieldDescription: ({ description }: { description: string }) => <p>{description}</p>,
  Button: ({
    children,
    onClick,
    disabled,
  }: {
    children: string
    onClick: () => void
    disabled?: boolean
  }) => (
    <button type="button" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}))

const props = {
  path: 'meta.title',
  field: { name: 'title', label: 'Meta title', type: 'text', admin: { description: 'Opis pola' } },
  kind: 'title',
  minLength: 50,
  maxLength: 60,
} as unknown as SeoMetaFieldProps

describe('getLengthStatus', () => {
  it('ocenia długość względem zaleceń', () => {
    expect(getLengthStatus(0, 50, 60)).toBe('empty')
    expect(getLengthStatus(20, 50, 60)).toBe('tooShort')
    expect(getLengthStatus(55, 50, 60)).toBe('good')
    expect(getLengthStatus(70, 50, 60)).toBe('tooLong')
  })

  it('opisuje długość z polską odmianą', () => {
    expect(describeLength(1, 50, 60)).toBe('Za krótko: 1 znak (zalecane 50–60)')
    expect(describeLength(52, 50, 60)).toBe('Dobra długość: 52 znaki (zalecane 50–60)')
    expect(describeLength(55, 50, 60)).toBe('Dobra długość: 55 znaków (zalecane 50–60)')
  })
})

describe('SeoMetaField', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    state.value = 'Umowy'
  })

  afterEach(() => vi.unstubAllGlobals())

  it('pokazuje pole z etykietą i licznikiem znaków', () => {
    render(<SeoMetaField {...props} />)
    expect(screen.getByLabelText('Meta title')).toHaveValue('Umowy')
    expect(screen.getByText('Za krótko: 5 znaków (zalecane 50–60)')).toBeInTheDocument()
    expect(screen.getByText('Opis pola')).toBeInTheDocument()
  })

  it('wstawia propozycję z serwera wysyłając tylko dane dokumentu', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ result: 'Umowy – radca prawny Jerzy Wyszyński' }),
    )
    vi.stubGlobal('fetch', fetchMock)
    render(<SeoMetaField {...props} />)
    fireEvent.click(screen.getByRole('button', { name: 'Wygeneruj automatycznie' }))
    await waitFor(() =>
      expect(setValue).toHaveBeenCalledWith('Umowy – radca prawny Jerzy Wyszyński'),
    )
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(init.body as string)).toEqual({
      collection: 'specializations',
      field: 'title',
      doc: { name: 'Umowy', lead: 'Lead' },
    })
  })

  it('przy błędzie serwera pokazuje komunikat', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 500 })),
    )
    render(<SeoMetaField {...props} />)
    fireEvent.click(screen.getByRole('button', { name: 'Wygeneruj automatycznie' }))
    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        'Nie udało się wygenerować propozycji. Spróbuj ponownie.',
      ),
    )
    expect(setValue).not.toHaveBeenCalled()
  })

  it('opis renderuje jako wielowierszowe pole', () => {
    render(<SeoMetaField {...props} kind="description" minLength={100} maxLength={155} />)
    expect(screen.getByLabelText('Meta title').tagName).toBe('TEXTAREA')
  })
})
