import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'

import { MainNav } from './MainNav'
import { megaMenuCloseDelay } from './MegaMenu'
import { layoutDataFixture } from '../../../../tests/fixtures/layoutData'

vi.mock('next/navigation', () => ({
  usePathname: () => '/specjalizacje/umowy',
}))

function renderNav() {
  const data = layoutDataFixture
  render(
    <MainNav
      items={data.navItems}
      specializations={data.specializations}
      megaMenu={data.megaMenu}
      contact={data.contact}
    />,
  )
  return screen.getByRole('button', { name: 'Specjalizacje – pokaż listę' })
}

const itemLink = (name: string) => screen.getByRole('link', { name, hidden: true })

describe('MegaMenu', () => {
  it('panel jest ukryty atrybutem hidden do pierwszego otwarcia', () => {
    const toggle = renderNav()
    const panel = document.getElementById(toggle.getAttribute('aria-controls') ?? '')
    expect(panel).toHaveAttribute('hidden')
    expect(panel).toHaveAttribute('inert')
    fireEvent.click(toggle)
    expect(panel).not.toHaveAttribute('hidden')
    expect(panel).not.toHaveAttribute('inert')
  })

  it('przycisk przełącza menu Enterem i Spacją (natywny click) i ustawia aria-expanded', () => {
    const toggle = renderNav()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('strzałka w dół otwiera menu i przenosi fokus na pierwszą pozycję', async () => {
    const toggle = renderNav()
    toggle.focus()
    fireEvent.keyDown(toggle, { key: 'ArrowDown' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await waitFor(() => expect(itemLink('Spory z bankami')).toHaveFocus())
  })

  it('strzałki poruszają się po siatce 3 kolumn, Home i End skaczą na krańce', async () => {
    const toggle = renderNav()
    fireEvent.keyDown(toggle, { key: 'ArrowDown' })
    await waitFor(() => expect(itemLink('Spory z bankami')).toHaveFocus())
    fireEvent.keyDown(itemLink('Spory z bankami'), { key: 'ArrowRight' })
    expect(itemLink('Umowy')).toHaveFocus()
    fireEvent.keyDown(itemLink('Umowy'), { key: 'ArrowDown' })
    expect(itemLink('Prawo karne')).toHaveFocus()
    fireEvent.keyDown(itemLink('Prawo karne'), { key: 'ArrowLeft' })
    expect(itemLink('Spadki')).toHaveFocus()
    fireEvent.keyDown(itemLink('Spadki'), { key: 'Home' })
    expect(itemLink('Spory z bankami')).toHaveFocus()
    fireEvent.keyDown(itemLink('Spory z bankami'), { key: 'End' })
    expect(itemLink('Prawo karne')).toHaveFocus()
    fireEvent.keyDown(itemLink('Prawo karne'), { key: 'ArrowUp' })
    expect(itemLink('Umowy')).toHaveFocus()
    fireEvent.keyDown(itemLink('Umowy'), { key: 'ArrowUp' })
    expect(toggle).toHaveFocus()
  })

  it('Escape zamyka menu i zwraca fokus na przycisk', async () => {
    const toggle = renderNav()
    fireEvent.keyDown(toggle, { key: 'ArrowDown' })
    await waitFor(() => expect(itemLink('Spory z bankami')).toHaveFocus())
    fireEvent.keyDown(itemLink('Spory z bankami'), { key: 'Escape' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })

  it('najechanie otwiera menu, a zamknięcie następuje z opóźnieniem', () => {
    vi.useFakeTimers()
    try {
      const toggle = renderNav()
      const item = toggle.closest('li') as HTMLLIElement
      fireEvent.mouseEnter(item)
      expect(toggle).toHaveAttribute('aria-expanded', 'true')
      fireEvent.mouseLeave(item)
      act(() => vi.advanceTimersByTime(megaMenuCloseDelay - 50))
      expect(toggle).toHaveAttribute('aria-expanded', 'true')
      fireEvent.mouseEnter(item)
      act(() => vi.advanceTimersByTime(megaMenuCloseDelay))
      expect(toggle).toHaveAttribute('aria-expanded', 'true')
      fireEvent.mouseLeave(item)
      act(() => vi.advanceTimersByTime(megaMenuCloseDelay))
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
    } finally {
      vi.useRealTimers()
    }
  })

  it('kliknięcie strzałki tuż po najechaniu zostawia menu otwarte, kolejne je zamyka', () => {
    const toggle = renderNav()
    fireEvent.mouseEnter(toggle.closest('li') as HTMLLIElement)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('oznacza aktywną sekcję i renderuje telefon w stopce mega menu', () => {
    renderNav()
    expect(screen.getByRole('link', { name: 'Specjalizacje' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(itemLink('500 600 700')).toHaveAttribute('href', 'tel:+48500600700')
  })
})
