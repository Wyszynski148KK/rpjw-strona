import { TextLink } from '@/components/ui/TextLink'
import { formatPhone, toMailtoHref, toTelHref } from '@/lib/utils/contact'

import type { TextLinkProps } from '@/components/ui/TextLink'
import type { ReactNode } from 'react'

type BaseProps = Omit<TextLinkProps, 'href' | 'children' | 'icon'> & {
  children?: ReactNode
  showIcon?: boolean
}

export type ContactLinkProps =
  | (BaseProps & { type: 'phone'; value: string; withCountryCode?: boolean })
  | (BaseProps & { type: 'email'; value: string; subject?: string })

export function ContactLink(props: ContactLinkProps) {
  if (props.type === 'phone') {
    const { type: _type, value, withCountryCode = false, showIcon = true, children, ...rest } = props
    return (
      <TextLink href={toTelHref(value)} icon={showIcon ? 'phone' : undefined} {...rest}>
        {children ?? formatPhone(value, { withCountryCode })}
      </TextLink>
    )
  }

  const { type: _type, value, subject, showIcon = true, children, ...rest } = props
  return (
    <TextLink href={toMailtoHref(value, subject)} icon={showIcon ? 'mail' : undefined} {...rest}>
      {children ?? value}
    </TextLink>
  )
}
