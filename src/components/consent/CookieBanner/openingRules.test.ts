import { consentCookieName } from '@/config/consent'

import { buildBannerOpenerScript, cookieBannerId } from './openingRules'

function runOpener(): boolean {
  document.body.innerHTML = `<div id="${cookieBannerId}" hidden></div>`
  new Function(buildBannerOpenerScript())()
  return !document.getElementById(cookieBannerId)!.hidden
}

describe('skrypt otwierający baner zgód', () => {
  afterEach(() => {
    document.cookie = `${consentCookieName}=; Path=/; Max-Age=0`
    window.history.replaceState(null, '', '/')
  })

  it('otwiera baner przy pierwszej wizycie', () => {
    expect(runOpener()).toBe(true)
  })

  it('nie otwiera banera, gdy jest zapisana decyzja', () => {
    document.cookie = `${consentCookieName}=zapisana; Path=/`
    expect(runOpener()).toBe(false)
  })

  it('uruchomiony w head odsłania baner, gdy ten pojawi się w dokumencie', async () => {
    document.body.innerHTML = ''
    new Function(buildBannerOpenerScript())()
    document.body.innerHTML = `<div id="${cookieBannerId}" hidden></div>`
    await vi.waitFor(() => expect(document.getElementById(cookieBannerId)!.hidden).toBe(false))
  })

  it.each(['/polityka-cookies', '/polityka-prywatnosci'])('nie zasłania %s', (path) => {
    window.history.replaceState(null, '', path)
    expect(runOpener()).toBe(false)
  })
})
