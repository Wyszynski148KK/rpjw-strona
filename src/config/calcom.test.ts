import { readFileSync } from 'node:fs'
import path from 'node:path'

import { calcomDesignTokens } from './calcom'

const tokensCss = readFileSync(path.resolve(__dirname, '../styles/tokens.css'), 'utf8')

function tokenValue(name: string): string | null {
  const match = tokensCss.match(new RegExp(`${name}:\\s*([^;]+);`))
  return match ? match[1].trim().toLowerCase() : null
}

describe('calcomDesignTokens', () => {
  it.each(Object.entries(calcomDesignTokens))(
    'wartość %s w embedzie Cal.com jest równa wartości z tokens.css',
    (_key, { token, value }) => {
      expect(tokenValue(token)).toBe(value.toLowerCase())
    },
  )
})
