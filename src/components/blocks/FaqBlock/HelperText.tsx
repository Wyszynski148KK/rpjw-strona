import { Fragment } from 'react'

import type { SettingsToken, SettingsTokenValues } from '@/lib/utils/settingsTokens'

export type HelperTextProps = {
  text: string
  tokens: SettingsTokenValues
  className?: string
}

export function HelperText({ text, tokens, className }: HelperTextProps) {
  const parts = text.split(/(\{[a-z-]+\})/g)
  return (
    <p className={className}>
      {parts.map((part, index) => {
        const token = part.match(/^\{([a-z-]+)\}$/)?.[1] as SettingsToken | undefined
        const value = token ? tokens[token] : null
        if (token && value) return <b key={index}>{value}</b>
        return <Fragment key={index}>{part}</Fragment>
      })}
    </p>
  )
}
