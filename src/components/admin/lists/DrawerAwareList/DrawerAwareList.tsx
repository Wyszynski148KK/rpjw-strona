'use client'

import { DefaultListView, useListDrawerContext } from '@payloadcms/ui'

import { ClearStepNav } from '@/components/admin/navigation/ClearStepNav'

import type { ListViewClientProps } from 'payload'
import type { ReactNode } from 'react'

export type DrawerAwareListProps = {
  defaultList: ListViewClientProps
  children: ReactNode
}

export function DrawerAwareList({ defaultList, children }: DrawerAwareListProps) {
  const { isInDrawer } = useListDrawerContext()
  if (isInDrawer) return <DefaultListView {...defaultList} />
  return (
    <>
      <ClearStepNav />
      {children}
    </>
  )
}
