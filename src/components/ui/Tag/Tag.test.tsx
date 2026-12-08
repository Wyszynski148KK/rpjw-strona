import { fireEvent, render, screen } from '@testing-library/react'

import { Tag } from './Tag'

describe('Tag', () => {
  it('renderuje etykietę jako span', () => {
    render(<Tag>Długi</Tag>)
    expect(screen.getByText('Długi').tagName).toBe('SPAN')
  })

  it('jako przycisk ma aria-pressed', () => {
    const onClick = vi.fn()
    render(
      <Tag pressed onClick={onClick}>
        Banki
      </Tag>,
    )
    const button = screen.getByRole('button', { name: 'Banki' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalled()
  })

  it('jako link oznacza bieżącą stronę', () => {
    render(
      <Tag href="/blog/kategoria/kredyty" current>
        Kredyty
      </Tag>,
    )
    expect(screen.getByRole('link', { name: 'Kredyty' })).toHaveAttribute('aria-current', 'page')
  })
})
