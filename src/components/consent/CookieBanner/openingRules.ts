import { consentCookieName } from '@/config/consent'
import { cookiePolicyPath, privacyPolicyPath } from '@/lib/seo/paths'

export const cookieBannerId = 'baner-cookies'

export const readableBeforeDecision = [cookiePolicyPath, privacyPolicyPath]

export function buildBannerOpenerScript(): string {
  const settings = [cookieBannerId, `${consentCookieName}=`, readableBeforeDecision]
  return `(function(id,cookie,readable){if(document.cookie.indexOf(cookie)>=0||readable.indexOf(location.pathname)>=0)return;var open=function(){var banner=document.getElementById(id);if(banner)banner.hidden=false;return Boolean(banner)};if(open())return;var observer=new MutationObserver(function(){if(open())observer.disconnect()});observer.observe(document.documentElement,{childList:true,subtree:true})})(${settings
    .map((value) => JSON.stringify(value))
    .join(',')})`
}
