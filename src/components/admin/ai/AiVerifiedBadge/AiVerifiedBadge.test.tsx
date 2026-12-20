import { render, screen } from '@testing-library/react'

import { AiVerifiedBadge, AiVerifiedCell } from './AiVerifiedBadge'

const state = vi.hoisted(() => ({ fields: {} as Record<string, { value: boolean }> }))

vi.mock('@payloadcms/ui', () => ({
  useFormFields: (selector: (context: [typeof state.fields]) => unknown) =>
    selector([state.fields]),
}))

describe('AiVerifiedBadge', () => {
  it('ostrzega tylko przy niesprawdzonym tekście z AI', () => {
    state.fields = { aiGenerated: { value: true }, aiVerified: { value: false } }
    const { rerender, container } = render(<AiVerifiedBadge />)
    expect(screen.getByText('AI – do sprawdzenia')).toBeInTheDocument()
    expect(screen.getByText(/także zaplanowana/)).toBeInTheDocument()
    state.fields = { aiGenerated: { value: true }, aiVerified: { value: true } }
    rerender(<AiVerifiedBadge />)
    expect(screen.getByText('AI – sprawdzone')).toBeInTheDocument()
    state.fields = {}
    rerender(<AiVerifiedBadge />)
    expect(container).toBeEmptyDOMElement()
  })

  it('oznacza dokumenty na liście', () => {
    const { rerender } = render(<AiVerifiedCell cellData={false} rowData={{ aiGenerated: true }} />)
    expect(screen.getByText('AI – do sprawdzenia')).toBeInTheDocument()
    rerender(<AiVerifiedCell cellData={false} rowData={{ aiGenerated: false }} />)
    expect(screen.getByText('–')).toBeInTheDocument()
  })
})
