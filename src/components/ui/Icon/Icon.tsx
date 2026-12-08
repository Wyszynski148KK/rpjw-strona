import { cx } from '@/lib/utils/cx'

import styles from './Icon.module.css'
import { icons } from './icons'

import type { IconGlyphProps, IconName } from './icons'

export type IconProps = IconGlyphProps & {
  name: IconName
  size?: number
  label?: string
}

export function Icon({ name, size = 22, label, className, ...rest }: IconProps) {
  const Glyph = icons[name]
  const accessibility = label
    ? { role: 'img', 'aria-label': label }
    : { 'aria-hidden': true as const, focusable: 'false' as const }

  return (
    <Glyph
      width={size}
      height={size}
      className={cx(styles.icon, className)}
      data-icon={name}
      {...accessibility}
      {...rest}
    />
  )
}
