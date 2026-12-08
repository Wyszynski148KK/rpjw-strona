import { render, screen } from '@testing-library/react'

import { EmptyArrayNotice, emptyArrayMessage } from './EmptyArrayNotice'

const formState: Record<string, { value?: unknown }> = {}

vi.mock('@payloadcms/ui', () => ({
  useFormFields: (selector: (context: [typeof formState]) => unknown) => selector([formState]),
}))

describe('EmptyArrayNotice', () => {
  it('pokazuje komunikat dla pustej sekcji', () => {
    formState.help = { value: 0 }
    render(<EmptyArrayNotice path="help" />)
    expect(screen.getByText(emptyArrayMessage)).toBeInTheDocument()
  })

  it('nic nie pokazuje, gdy sekcja ma elementy i brak opisu', () => {
    formState.help = { value: 2 }
    const { container } = render(<EmptyArrayNotice path="help" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('zawsze pokazuje opis pomocniczy', () => {
    formState.help = { value: 1 }
    render(<EmptyArrayNotice path="help" description="Opis sekcji" />)
    expect(screen.getByText('Opis sekcji')).toBeInTheDocument()
    expect(screen.queryByText(emptyArrayMessage)).not.toBeInTheDocument()
  })
})
