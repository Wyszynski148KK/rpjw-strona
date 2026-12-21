import type { AdminIconName } from '@/components/admin/AdminIcon'
import type { UserRole } from '@/payload/access'

export type NavItem = {
  label: string
  path: string
  icon: AdminIconName
  badge?: number
}

export type NavGroup = {
  label: string | null
  items: NavItem[]
}

const collection = (slug: string) => `/collections/${slug}`
const global = (slug: string) => `/globals/${slug}`

export const dashboardItem: NavItem = { label: 'Pulpit', path: '', icon: 'dashboard' }

const contentGroup: NavGroup = {
  label: 'Treści',
  items: [
    { label: 'Strony', path: collection('pages'), icon: 'pages' },
    { label: 'Specjalizacje', path: collection('specializations'), icon: 'list' },
    { label: 'Blog – wpisy', path: collection('posts'), icon: 'pencil' },
    { label: 'Opinie Google', path: collection('reviews'), icon: 'star' },
    { label: 'Media', path: collection('media'), icon: 'image' },
  ],
}

const systemGroup: NavGroup = {
  label: 'System',
  items: [
    { label: 'Przekierowania 301', path: collection('redirects'), icon: 'arrow' },
    { label: 'Ustawienia globalne', path: global('site-settings'), icon: 'settings' },
    { label: 'Styl autora', path: global('ai-style'), icon: 'sparkle' },
    { label: 'Użytkownicy', path: collection('users'), icon: 'users' },
    { label: 'Moje konto', path: '/account', icon: 'account' },
  ],
}

const developerGroup: NavGroup = {
  label: 'Deweloper',
  items: [
    { label: 'Kategorie bloga', path: collection('categories'), icon: 'list' },
    { label: 'Zużycie AI', path: collection('ai-usage'), icon: 'sparkle' },
    { label: 'Menu strony', path: global('navigation'), icon: 'menu' },
    { label: 'Stopka', path: global('footer'), icon: 'pages' },
  ],
}

export function getNavGroups(role: UserRole | null | undefined, newInquiries: number): NavGroup[] {
  const clientsGroup: NavGroup = {
    label: 'Klienci',
    items: [
      { label: 'Zapytania', path: collection('inquiries'), icon: 'mail', badge: newInquiries },
      { label: 'Rezerwacje', path: collection('bookings'), icon: 'calendar' },
    ],
  }
  const groups = [{ label: null, items: [dashboardItem] }, contentGroup, clientsGroup, systemGroup]
  return role === 'developer' ? [...groups, developerGroup] : groups
}

export function isCurrentItem(item: NavItem, section: string): boolean {
  if (item.path === '') return section === ''
  return section === item.path || section.startsWith(`${item.path}/`)
}

export function getSectionLabel(groups: NavGroup[], section: string): string {
  const items = groups.flatMap((group) => group.items)
  return items.find((item) => isCurrentItem(item, section))?.label ?? 'Panel'
}
