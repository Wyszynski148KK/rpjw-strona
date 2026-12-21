import { useConfig } from '@payloadcms/ui'

export function useAdminApi(): string {
  const { config } = useConfig()
  return `${config.serverURL}${config.routes.api}`
}
