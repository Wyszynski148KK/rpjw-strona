import type { MenuOrigin } from './mobileMenuContext'

export function getMenuOrigin(
  trigger: HTMLElement | null,
  panel: HTMLElement | null,
): MenuOrigin | null {
  if (!trigger) return null
  const button = trigger.getBoundingClientRect()
  const area = panel?.getBoundingClientRect()
  return {
    x: Math.round(button.left + button.width / 2 - (area?.left ?? 0)),
    y: Math.round(button.top + button.height / 2 - (area?.top ?? 0)),
  }
}
