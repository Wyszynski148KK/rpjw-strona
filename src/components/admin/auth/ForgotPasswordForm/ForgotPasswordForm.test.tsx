import { fireEvent, render, screen } from '@testing-library/react'

import { ForgotPasswordForm } from './ForgotPasswordForm'

import type { ReactNode } from 'react'

vi.mock('@payloadcms/ui', () => ({
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

describe('ForgotPasswordForm', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('po wysłaniu pokazuje komunikat, który nie zdradza, czy konto istnieje', async () => {
    const fetchMock = vi.fn(async () => Response.json({ message: 'Success' }))
    vi.stubGlobal('fetch', fetchMock)
    render(<ForgotPasswordForm loginHref="/admin/login" />)
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'a@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Wyślij link' }))
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Jeśli konto istnieje, wysłaliśmy link do ustawienia nowego hasła.',
    )
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/users/forgot-password',
      expect.objectContaining({ method: 'POST' }),
    )
  })
})
