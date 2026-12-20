import { redirect } from 'next/navigation'
import { getSafeRedirect } from 'payload/shared'

import { AuthShell } from '../AuthShell'
import { LoginForm } from '../LoginForm'

import type { AdminViewServerProps } from 'payload'

export function LoginView({ initPageResult, searchParams }: AdminViewServerProps) {
  const { req } = initPageResult
  const adminRoute = req.payload.config.routes.admin
  const target = getSafeRedirect({
    fallbackTo: adminRoute,
    redirectTo: searchParams?.redirect ?? '',
  })
  if (req.user) redirect(target)

  return (
    <AuthShell title="Zaloguj się">
      <LoginForm redirectTo={target} forgotHref={`${adminRoute}/forgot`} />
    </AuthShell>
  )
}
