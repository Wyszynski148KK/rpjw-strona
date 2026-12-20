import { ClearStepNav } from '@/components/admin/navigation/ClearStepNav'

import { AccountForm } from '../AccountForm'

import type { AdminViewServerProps } from 'payload'

export function AccountView({ initPageResult }: AdminViewServerProps) {
  const { user } = initPageResult.req
  if (!user) return null
  return (
    <div className="adm-main">
      <ClearStepNav />
      <div className="adm-head">
        <h1>Moje konto</h1>
      </div>
      <AccountForm id={user.id} name={user.name} email={user.email} />
    </div>
  )
}
