import { Link } from '@payloadcms/ui'

import { DrawerAwareList, pickDefaultListProps } from '@/components/admin/lists/DrawerAwareList'
import { FilterLinks } from '@/components/admin/lists/FilterLinks'
import { ListPager } from '@/components/admin/lists/ListPager'
import {
  buildListHref,
  readOption,
  readParam,
  readPositiveInteger,
} from '@/components/admin/lists/listParams'
import { ListSearch } from '@/components/admin/lists/ListSearch'
import { isAiEnabled } from '@/lib/ai/settings'

import { CategoriesPanel } from '../CategoriesPanel'
import { getPosts, postFilterKeys } from '../getPosts'
import { PostsTable } from '../PostsTable'
import styles from './PostsView.module.css'

import type { PostFilter } from '../getPosts'
import type { AdminListProps } from '@/components/admin/lists/types'

const filterLabels: Record<PostFilter, string> = {
  all: 'Wszystkie',
  published: 'Opublikowane',
  draft: 'Szkice',
  scheduled: 'Zaplanowane',
}

const categoriesTab = 'kategorie'

export async function PostsView(props: AdminListProps) {
  const { payload, searchParams } = props
  const filter = readOption(searchParams, 'status', postFilterKeys, 'all')
  const isCategoriesTab = readParam(searchParams, 'zakladka') === categoriesTab
  const query = readParam(searchParams, 'q')
  const page = readPositiveInteger(searchParams, 'strona') ?? 1
  const path = `${payload.config.routes.admin}/collections/posts`
  const status = filter === 'all' ? undefined : filter

  const [{ rows, totalPages }, categories, hasAi] = await Promise.all([
    getPosts(payload, { filter, query, page }),
    payload.find({ collection: 'categories', sort: 'name', pagination: false, depth: 0 }),
    isAiEnabled(payload),
  ])

  return (
    <DrawerAwareList defaultList={pickDefaultListProps(props)}>
      <div className="adm-main">
        <div className="adm-head">
          <h1>Blog</h1>
          <div className="adm-actions">
            {hasAi ? (
              <Link href={`${path}/create?ai=1`} prefetch={false} className="abtn abtn-g">
                ✦ Napisz z AI
              </Link>
            ) : null}
            <Link href={`${path}/create`} prefetch={false} className="abtn abtn-p">
              + Nowy wpis
            </Link>
          </div>
        </div>
        <FilterLinks
          label="Blog"
          links={[
            { label: 'Wpisy', href: path, isCurrent: !isCategoriesTab },
            {
              label: `Kategorie (${categories.docs.length})`,
              href: buildListHref(path, { zakladka: categoriesTab }),
              isCurrent: isCategoriesTab,
            },
          ]}
        />
        {isCategoriesTab ? (
          <CategoriesPanel
            categories={categories.docs.map(({ id, name, slug, postCount }) => ({
              id,
              name,
              slug,
              postCount: postCount ?? 0,
            }))}
          />
        ) : (
          <>
            <div className={styles.toolbar}>
              <FilterLinks
                label="Filtr statusu"
                links={postFilterKeys.map((key) => ({
                  label: filterLabels[key],
                  href: buildListHref(path, { status: key === 'all' ? null : key, q: query }),
                  isCurrent: key === filter,
                }))}
              />
              <ListSearch
                path={path}
                label="Szukaj wpisu"
                placeholder="Szukaj wpisu…"
                query={query}
                params={{ status }}
              />
            </div>
            <PostsTable rows={rows} path={path} />
            <ListPager
              path={path}
              page={page}
              totalPages={totalPages}
              params={{ status, q: query }}
            />
          </>
        )}
      </div>
    </DrawerAwareList>
  )
}
