import { useConfig } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'

export function useAdminSection(): { adminRoute: string; section: string } {
  const { config } = useConfig()
  const pathname = usePathname()
  const adminRoute = config.routes.admin
  const section = pathname.startsWith(adminRoute) ? pathname.slice(adminRoute.length) : ''
  return { adminRoute, section: section === '/' ? '' : section }
}
