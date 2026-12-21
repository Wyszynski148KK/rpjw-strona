import type { NextConfig } from 'next'

type HeaderRules = Awaited<ReturnType<NonNullable<NextConfig['headers']>>>

type HeaderRule = HeaderRules[number]

export type ContentSecurityPolicyOptions = {
  isDevelopment: boolean
  isHttps: boolean
}

const googleMeasurementHosts = [
  'https://www.googletagmanager.com',
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
]

export const contentSecuritySources = {
  calcomScript: ['https://app.cal.com'],
  calcomFrame: ['https://app.cal.com', 'https://cal.com'],
  turnstile: ['https://challenges.cloudflare.com'],
  stripeFrame: ['https://js.stripe.com', 'https://hooks.stripe.com', 'https://checkout.stripe.com'],
  googleTagManager: ['https://www.googletagmanager.com'],
  googleMeasurement: googleMeasurementHosts,
  googleMaps: ['https://www.google.com'],
}

export function buildContentSecurityPolicy({
  isDevelopment,
  isHttps,
}: ContentSecurityPolicyOptions): string {
  const sources = contentSecuritySources
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      ...(isDevelopment ? ["'unsafe-eval'"] : []),
      ...sources.calcomScript,
      ...sources.turnstile,
      ...sources.googleTagManager,
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:', ...sources.googleMeasurement],
    'font-src': ["'self'", 'data:', ...sources.calcomFrame],
    'connect-src': [
      "'self'",
      ...(isDevelopment ? ['ws:'] : []),
      ...sources.calcomFrame,
      ...sources.turnstile,
      ...sources.googleMeasurement,
    ],
    'frame-src': [
      "'self'",
      ...sources.calcomFrame,
      ...sources.turnstile,
      ...sources.stripeFrame,
      ...sources.googleTagManager,
      ...sources.googleMaps,
    ],
    'worker-src': ["'self'", 'blob:'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'self'"],
    ...(isHttps ? { 'upgrade-insecure-requests': [] } : {}),
  }
  return Object.entries(directives)
    .map(([directive, values]) => [directive, ...values].join(' '))
    .join('; ')
}

export const transportHeaders = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
} as const

export function buildSecurityHeaderRules(options: ContentSecurityPolicyOptions): HeaderRules {
  const headers = {
    'Content-Security-Policy': buildContentSecurityPolicy(options),
    ...transportHeaders,
  }
  return [
    {
      source: '/:path*',
      headers: Object.entries(headers).map(([key, value]) => ({ key, value })),
    },
  ]
}

const requestsClientHints = ({ headers }: HeaderRule) =>
  headers.some(({ key }) => key === 'Critical-CH')

export function limitClientHintsToPanel(config: NextConfig): NextConfig {
  return {
    ...config,
    headers: async () => {
      const rules = (await config.headers?.()) ?? []
      return rules.map((rule) =>
        requestsClientHints(rule) ? { ...rule, source: '/admin/:path*' } : rule,
      )
    },
  }
}
