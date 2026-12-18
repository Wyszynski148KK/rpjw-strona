import { render, screen } from '@testing-library/react'

import { GoogleSourceLabel } from './GoogleSourceLabel'

describe('GoogleSourceLabel', () => {
  it('linkuje do wizytówki w nowej karcie', () => {
    render(<GoogleSourceLabel profileUrl="https://g.page/kancelaria" />)
    const link = screen.getByRole('link', { name: /Profilu Firmy w\sGoogle/ })
    expect(link).toHaveAttribute('href', 'https://g.page/kancelaria')
    expect(link).toHaveAttribute('rel', 'noopener')
  })

  it('bez wizytówki jest zwykłym tekstem', () => {
    const { container } = render(<GoogleSourceLabel profileUrl={null} />)
    expect(container).toHaveTextContent('Opinie pochodzą z Profilu Firmy w Google')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
