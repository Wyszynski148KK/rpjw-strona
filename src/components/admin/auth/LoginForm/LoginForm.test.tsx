import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { LoginForm } from './LoginForm'

import type { ReactNode } from 'react'

vi.mock('@payloadcms/ui', () => ({
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

const fillAndSubmit = () => {
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'a@example.com' } })
  fireEvent.change(screen.getByLabelText('Hasło'), { target: { value: 'haslo' } })
  fireEvent.click(screen.getByRole('button', { name: 'Zaloguj się' }))
}

describe('LoginForm', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('wysyła dane i pokazuje komunikat o błędnym haśle', async () => {
    const message = 'Nieprawidłowy e-mail lub hasło. Spróbuj ponownie.'
    const fetchMock = vi.fn(async () => Response.json({ errors: [{ message }] }, { status: 401 }))
    vi.stubGlobal('fetch', fetchMock)
    render(<LoginForm redirectTo="/admin" forgotHref="/admin/forgot" />)
    fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/users/login')
    expect(JSON.parse(init.body as string)).toEqual({ email: 'a@example.com', password: 'haslo' })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Zaloguj się' })).toBeEnabled())
  })

  it('prowadzi do resetu hasła', () => {
    render(<LoginForm redirectTo="/admin" forgotHref="/admin/forgot" />)
    expect(screen.getByRole('link', { name: 'Nie pamiętam hasła' })).toHaveAttribute(
      'href',
      '/admin/forgot',
    )
  })
})
