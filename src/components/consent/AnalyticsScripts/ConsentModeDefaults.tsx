import { buildConsentDefaultsScript } from '@/lib/consent'

export function ConsentModeDefaults() {
  return (
    <script
      id="consent-mode-defaults"
      dangerouslySetInnerHTML={{ __html: buildConsentDefaultsScript() }}
    />
  )
}
