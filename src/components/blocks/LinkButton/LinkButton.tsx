import { Button } from '@/components/ui/Button'
import { fixOrphans } from '@/lib/typography/fixOrphans'

import type { ButtonSize, ButtonVariant } from '@/components/ui/Button'
import type { IconName } from '@/components/ui/Icon'
import type { LayoutLink } from '@/types/layout'

export type LinkButtonProps = {
  link: LayoutLink
  variant?: ButtonVariant
  size?: ButtonSize
  block?: boolean
  icon?: IconName
  className?: string
}

export function LinkButton({
  link,
  variant = 'gold',
  size,
  block,
  icon,
  className,
}: LinkButtonProps) {
  return (
    <Button
      href={link.href}
      variant={variant}
      size={size}
      block={block}
      icon={icon}
      className={className}
      target={link.newTab ? '_blank' : undefined}
      rel={link.newTab ? 'noopener noreferrer' : undefined}
    >
      {fixOrphans(link.label)}
    </Button>
  )
}

export function iconForHref(href: string): IconName | undefined {
  if (href.startsWith('tel:')) return 'phone'
  if (href.startsWith('mailto:')) return 'mail'
  return undefined
}
