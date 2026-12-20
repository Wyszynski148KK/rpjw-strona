import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { RedirectForm } from './RedirectForm'
import { stripSiteUrl, validateRedirect } from './validateRedirect'

const router = { refresh: vi.fn() }
const fetchMock = vi.fn(async () => Response.json({ doc: {} }, { status: 201 }))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@payloadcms/ui', () => ({
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
  toast: { success: vi.fn(), error: vi.fn() },
}))

const submit = (from: string, to: string) => {
  fireEvent.change(screen.getByLabelText('Stary adres'), { target: { value: from } })
  fireEvent.change(screen.getByLabelText('Nowy adres'), { target: { value: to } })
  fireEvent.click(screen.getByRole('button', { name: 'Dodaj przekierowanie' }))
}

describe('validateRedirect', () => {
  it('wymaga różnych, poprawnych adresów', () => {
    expect(validateRedirect({ from: '/a', to: '/b' })).toEqual({})
    expect(validateRedirect({ from: '/a', to: 'https://example.com' })).toEqual({})
    expect(validateRedirect({ from: 'a', to: 'b' })).toHaveProperty('from')
    expect(validateRedirect({ from: '/', to: '/b' })).toHaveProperty('from')
    expect(validateRedirect({ from: '/a', to: '/a' })).toHaveProperty('to')
  })

  it('usuwa domenę własnej strony', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl')
    expect(stripSiteUrl(' https://rpjw.pl/kontakt ')).toBe('/kontakt')
    expect(stripSiteUrl('https://inna.pl/x')).toBe('https://inna.pl/x')
    vi.unstubAllEnvs()
  })
})

describe('RedirectForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('fetch', fetchMock)
    render(<RedirectForm />)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('zapisuje przekierowanie 301', async () => {
    submit('/stara', '/nowa')
    await waitFor(() => expect(router.refresh).toHaveBeenCalled())
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(init.body as string)).toEqual({
      from: '/stara',
      to: { type: 'custom', url: '/nowa' },
      type: '301',
    })
  })

  it('przy błędnym adresie nic nie wysyła', () => {
    submit('stara', '/nowa')
    expect(screen.getByLabelText('Stary adres')).toHaveAttribute('aria-invalid', 'true')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
