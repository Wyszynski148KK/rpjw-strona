import { fireEvent, render, screen } from '@testing-library/react'

import { ArrayRowControls } from './ArrayRowControls'
import { getParentPath, getRowTitle } from './getRowTitle'

const moveFieldRow = vi.fn()
const removeFieldRow = vi.fn()
const setModified = vi.fn()
const rowLabel = { data: { title: 'Analiza umowy' } as unknown, path: 'steps.1', rowNumber: 1 }

vi.mock('@payloadcms/ui', () => ({
  useRowLabel: () => rowLabel,
  useForm: () => ({ moveFieldRow, removeFieldRow, setModified }),
  useFormFields: (selector: (context: [Record<string, { value: number }>]) => unknown) =>
    selector([{ steps: { value: 3 } }]),
}))

describe('ArrayRowControls', () => {
  beforeEach(() => vi.clearAllMocks())

  it('pokazuje numer i tytuł wiersza', () => {
    render(<ArrayRowControls />)
    expect(screen.getByText('2.')).toBeInTheDocument()
    expect(screen.getByText('Analiza umowy')).toBeInTheDocument()
  })

  it('przesuwa wiersz w górę i w dół', () => {
    render(<ArrayRowControls />)
    fireEvent.click(screen.getByRole('button', { name: 'Przesuń element 2 w górę' }))
    expect(moveFieldRow).toHaveBeenCalledWith({ path: 'steps', moveFromIndex: 1, moveToIndex: 0 })
    fireEvent.click(screen.getByRole('button', { name: 'Przesuń element 2 w dół' }))
    expect(moveFieldRow).toHaveBeenCalledWith({ path: 'steps', moveFromIndex: 1, moveToIndex: 2 })
    expect(setModified).toHaveBeenCalledWith(true)
  })

  it('usuwa wiersz', () => {
    render(<ArrayRowControls />)
    fireEvent.click(screen.getByRole('button', { name: 'Usuń element 2' }))
    expect(removeFieldRow).toHaveBeenCalledWith({ path: 'steps', rowIndex: 1 })
  })

  it('blokuje przesuwanie poza zakres', () => {
    rowLabel.rowNumber = 0
    render(<ArrayRowControls />)
    expect(screen.getByRole('button', { name: 'Przesuń element 1 w górę' })).toBeDisabled()
    rowLabel.rowNumber = 1
  })
})

describe('getRowTitle', () => {
  it('wybiera pierwsze wypełnione pole tekstowe', () => {
    expect(getRowTitle({ question: 'Ile to trwa?' })).toBe('Ile to trwa?')
    expect(getRowTitle({ title: ' ', text: 'Punkt' })).toBe('Punkt')
    expect(getRowTitle(null)).toBe('')
  })
})

describe('getParentPath', () => {
  it('zwraca ścieżkę tablicy dla ścieżki wiersza', () => {
    expect(getParentPath('layout.2.items.0')).toBe('layout.2.items')
  })
})
