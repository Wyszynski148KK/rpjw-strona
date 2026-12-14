import { render, screen } from '@testing-library/react'

import { SystemPage } from './SystemPage'

describe('SystemPage', () => {
  it('jeden H1, akcje i opcjonalny telefon z ustawień', () => {
    render(
      <SystemPage
        icon={{ name: 'check', status: 'success' }}
        title="Tytuł"
        lead="Opis"
        actions={<button type="button">Akcja</button>}
        phone="+48 500 600 700"
      />,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('link', { name: '+48 500 600 700' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
  })

  it('bez telefonu nie pokazuje linii z numerem', () => {
    render(<SystemPage code="404" title="Tytuł" lead="Opis" actions={null} />)
    expect(screen.queryByText(/Zadzwoń/)).not.toBeInTheDocument()
  })
})
