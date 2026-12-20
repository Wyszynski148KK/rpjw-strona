import { Link } from '@payloadcms/ui'

import { AdminIcon } from '@/components/admin/AdminIcon'

import styles from './QuickActions.module.css'

export type QuickActionsProps = {
  homePageId: number | null
  adminRoute: string
  hasAi: boolean
}

export function QuickActions({ homePageId, adminRoute, hasAi }: QuickActionsProps) {
  const newPostHref = `${adminRoute}/collections/posts/create`
  const pagesHref = `${adminRoute}/collections/pages`
  return (
    <section className={`pnl ${styles.panel}`} aria-labelledby="quick-actions">
      <h2 id="quick-actions">Szybkie akcje</h2>
      <div className="adm-actions">
        <Link href={newPostHref} prefetch={false} className="abtn abtn-p">
          <AdminIcon name="plus" />
          Nowy wpis
        </Link>
        {hasAi ? (
          <Link href={`${newPostHref}?ai=1`} prefetch={false} className="abtn abtn-g">
            <AdminIcon name="sparkle" />
            Napisz wpis z AI
          </Link>
        ) : null}
        <Link
          href={homePageId ? `${pagesHref}/${homePageId}` : pagesHref}
          prefetch={false}
          className="abtn"
        >
          <AdminIcon name="pencil" />
          Edytuj stronę główną
        </Link>
      </div>
    </section>
  )
}
