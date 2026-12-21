import { buildBannerOpenerScript } from './openingRules'

export function CookieBannerOpener() {
  return (
    <script
      id="baner-cookies-start"
      dangerouslySetInnerHTML={{ __html: buildBannerOpenerScript() }}
    />
  )
}
