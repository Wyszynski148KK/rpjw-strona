import Link from 'next/link'

import { AdminLogo } from '@/components/admin/branding/AdminLogo'
import { getDisplayHost } from '@/lib/seo/paths'

import styles from './AuthShell.module.css'

import type { ReactNode } from 'react'

export type AuthShellProps = {
  title: string
  children: ReactNode
}

export function AuthShell({ title, children }: AuthShellProps) {
  return (
    <main className={styles.shell}>
      <div className={styles.brand}>
        <AdminLogo />
      </div>
      <p className={styles.caption}>Panel administracyjny</p>
      <div className={`pnl ${styles.card}`}>
        <h1>{title}</h1>
        {children}
      </div>
      <Link className={`txt-a ${styles.home}`} href="/" prefetch={false}>
        ← Wróć na stronę {getDisplayHost()}
      </Link>
    </main>
  )
}
