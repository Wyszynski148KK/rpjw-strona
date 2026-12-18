const analyticsCookiePattern = /^_(ga|gid|gat)(_|$)/

const measurementCookiePattern = /^_ga_([A-Z0-9]+)$/

function cookieNames(): string[] {
  return document.cookie.split('; ').map((cookie) => cookie.split('=')[0])
}

function parentDomains(hostname: string): string[] {
  const labels = hostname.split('.')
  return labels.slice(0, -1).map((_, index) => `.${labels.slice(index).join('.')}`)
}

export function findMeasurementIds(): string[] {
  return cookieNames().flatMap((name) => {
    const suffix = name.match(measurementCookiePattern)?.[1]
    return suffix ? [`G-${suffix}`] : []
  })
}

export function removeAnalyticsCookies(): void {
  for (const name of cookieNames().filter((cookie) => analyticsCookiePattern.test(cookie))) {
    const expired = `${name}=; Path=/; Max-Age=0`
    document.cookie = expired
    for (const domain of parentDomains(window.location.hostname)) {
      document.cookie = `${expired}; Domain=${domain}`
    }
  }
}
