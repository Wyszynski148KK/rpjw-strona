import { redirect } from 'next/navigation'

import { AuthShell } from '../AuthShell'
import { ForgotPasswordForm } from '../ForgotPasswordForm'

import type { AdminViewServerProps } from 'payload'

export function ForgotPasswordView({ initPageResult }: AdminViewServerProps) {
  const { req } = initPageResult
  const adminRoute = req.payload.config.routes.admin
  if (req.user) redirect(`${adminRoute}/account`)

  return (
    <AuthShell title="Reset hasła">
      <ForgotPasswordForm loginHref={`${adminRoute}/login`} />
    </AuthShell>
  )
}
