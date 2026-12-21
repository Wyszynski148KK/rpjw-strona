import { readFileSync } from 'node:fs'

import {
  buildContentSecurityPolicy,
  buildSecurityHeaderRules,
  limitClientHintsToPanel,
  transportHeaders,
} from './httpHeaders'

const production = { isDevelopment: false, isHttps: true }

function directive(policy: string, name: string): string[] {
  const entry = policy.split('; ').find((part) => part.split(' ')[0] === name)
  return entry?.split(' ').slice(1) ?? []
}

describe('nagłówki HTTP', () => {
  it('CSP dopuszcza tylko używane usługi zewnętrzne', () => {
    const policy = buildContentSecurityPolicy(production)
    expect(directive(policy, 'default-src')).toEqual(["'self'"])
    expect(directive(policy, 'script-src')).toEqual([
      "'self'",
      "'unsafe-inline'",
      'https://app.cal.com',
      'https://challenges.cloudflare.com',
      'https://www.googletagmanager.com',
    ])
    expect(directive(policy, 'frame-src')).toEqual(
      expect.arrayContaining([
        'https://app.cal.com',
        'https://challenges.cloudflare.com',
        'https://js.stripe.com',
        'https://www.google.com',
      ]),
    )
    expect(directive(policy, 'frame-ancestors')).toEqual(["'self'"])
    expect(directive(policy, 'object-src')).toEqual(["'none'"])
    expect(policy).toContain('upgrade-insecure-requests')
  })

  it('eval i WebSocket są dozwolone tylko w trybie deweloperskim', () => {
    expect(buildContentSecurityPolicy(production)).not.toMatch(/unsafe-eval|ws:/)
    const development = buildContentSecurityPolicy({ isDevelopment: true, isHttps: false })
    expect(directive(development, 'script-src')).toContain("'unsafe-eval'")
    expect(directive(development, 'connect-src')).toContain('ws:')
    expect(development).not.toContain('upgrade-insecure-requests')
  })

  it('wartości nagłówków są takie same w aplikacji i w Caddy', () => {
    const caddyfile = readFileSync('deploy/Caddyfile', 'utf8')
    for (const [name, value] of Object.entries(transportHeaders)) {
      expect(caddyfile).toContain(`${name} "${value}"`)
    }
  })

  it('wskazówki klienta Payload zostają tylko w panelu', async () => {
    const securityRules = buildSecurityHeaderRules(production)
    const config = limitClientHintsToPanel({
      headers: async () => [
        ...securityRules,
        { source: '/:path*', headers: [{ key: 'Critical-CH', value: 'x' }] },
      ],
    })
    const rules = await config.headers?.()
    expect(rules?.map(({ source }) => source)).toEqual(['/:path*', '/admin/:path*'])
  })
})
