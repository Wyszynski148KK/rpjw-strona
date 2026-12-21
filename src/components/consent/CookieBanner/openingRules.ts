import { consentCookieName } from '@/config/consent'
import { cookiePolicyPath, privacyPolicyPath } from '@/lib/seo/paths'

export const cookieBannerId = 'baner-cookies'

export const readableBeforeDecision = [cookiePolicyPath, privacyPolicyPath]

export function buildBannerOpenerScript(): string {
  const settings = [cookieBannerId, `${consentCookieName}=`, readableBeforeDecision]
  return `(function(id,cookie,readable){var banner=document.getElementById(id);if(banner&&document.cookie.indexOf(cookie)<0&&readable.indexOf(location.pathname)<0)banner.hidden=false})(${settings
    .map((value) => JSON.stringify(value))
    .join(',')})`
}
