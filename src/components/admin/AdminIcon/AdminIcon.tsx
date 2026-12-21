import { iconPaths } from './iconPaths'

import type { AdminIconName } from './iconPaths'

export type AdminIconProps = { name: AdminIconName }

export function AdminIcon({ name }: AdminIconProps) {
  return (
    <svg className="adm-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d={iconPaths[name]} />
    </svg>
  )
}
