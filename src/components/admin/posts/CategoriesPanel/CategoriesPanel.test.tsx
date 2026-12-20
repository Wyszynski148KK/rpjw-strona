import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { CategoriesPanel } from './CategoriesPanel'

const router = { refresh: vi.fn() }

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@payloadcms/ui', () => ({
  useConfig: () => ({ config: { serverURL: '', routes: { api: '/api' } } }),
  toast: { success: vi.fn(), error: vi.fn() },
}))

const categories = [
  { id: 1, name: 'Windykacja', slug: 'windykacja', postCount: 3 },
  { id: 2, name: 'Spadki', slug: 'spadki', postCount: 0 },
]

const fetchMock = vi.fn()

const bodyOf = (call: number) => JSON.parse(fetchMock.mock.calls[call][1].body)

describe('CategoriesPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    fetchMock.mockImplementation(async () => Response.json({ doc: {} }))
    vi.stubGlobal('fetch', fetchMock)
    render(<CategoriesPanel categories={categories} />)
  })
  afterEach(() => vi.unstubAllGlobals())

  const add = (name: string) => {
    fireEvent.change(screen.getByLabelText('Nowa kategoria'), { target: { value: name } })
    fireEvent.click(screen.getByRole('button', { name: '+ Dodaj kategorię' }))
  }

  it('pilnuje pustych i powtórzonych nazw', () => {
    add('')
    expect(screen.getByRole('alert')).toHaveTextContent('Wpisz nazwę kategorii.')
    add('spadki')
    expect(screen.getByRole('alert')).toHaveTextContent('Taka kategoria już istnieje.')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('dodaje kategorię z adresem bez polskich znaków', async () => {
    add('Prawo spółek')
    await waitFor(() => expect(router.refresh).toHaveBeenCalled())
    expect(bodyOf(0)).toEqual({ name: 'Prawo spółek', slug: 'prawo-spolek' })
  })

  it('zmienia nazwę w wierszu', async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Zmień nazwę: Spadki' }))
    fireEvent.change(screen.getByLabelText('Nowa nazwa kategorii'), {
      target: { value: 'Prawo spadkowe' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Zapisz' }))
    await waitFor(() => expect(router.refresh).toHaveBeenCalled())
    expect(fetchMock.mock.calls[0][0]).toBe('/api/categories/2')
    expect(bodyOf(0)).toEqual({ name: 'Prawo spadkowe', slug: 'prawo-spadkowe' })
  })

  it('usuwa po potwierdzeniu i pokazuje powód odmowy', async () => {
    fetchMock.mockImplementation(async () =>
      Response.json({ errors: [{ message: 'Nie można usunąć kategorii' }] }, { status: 409 }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Usuń kategorię: Windykacja' }))
    expect(fetchMock).not.toHaveBeenCalled()
    expect(screen.getByText('Usunąć kategorię?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Usuń' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Nie można usunąć kategorii')
  })
})
