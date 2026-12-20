import { randomBytes } from 'node:crypto'

import { userInvitationEmail } from '@/lib/email/templates'
import { getAbsoluteUrl, getDisplayHost } from '@/lib/seo/paths'
import { hasFullAccess } from '@/payload/access'

import { inviteSchema } from './inviteSchema'

import type { InviteInput } from './inviteSchema'
import type { User } from '@/types/payload-types'
import type { Endpoint, PayloadRequest } from 'payload'

const invitationHours = 72
const millisecondsInHour = 60 * 60 * 1000

function reply(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function readInput(req: PayloadRequest): Promise<unknown> {
  try {
    return await req.json?.()
  } catch {
    return null
  }
}

async function sendInvitation(req: PayloadRequest, { name, email }: InviteInput): Promise<void> {
  const token = await req.payload.forgotPassword({
    collection: 'users',
    data: { email },
    disableEmail: true,
    expiration: invitationHours * millisecondsInHour,
  })
  if (!token) throw new Error('Nie udało się utworzyć linku do ustawienia hasła')
  const { subject, html, text } = userInvitationEmail({
    name,
    resetUrl: getAbsoluteUrl(`/admin/reset/${token}`),
    siteHost: getDisplayHost(),
    validHours: invitationHours,
  })
  await req.payload.sendEmail({ to: email, subject, html, text })
}

export async function handleInvite(req: PayloadRequest): Promise<Response> {
  if (!req.user) return reply({ error: 'Zaloguj się do panelu, aby zaprosić użytkownika.' }, 401)
  if (req.user.collection !== 'users' || !hasFullAccess(req.user as User)) {
    return reply({ error: 'Brak uprawnień do zapraszania użytkowników.' }, 403)
  }

  const parsed = inviteSchema.safeParse(await readInput(req))
  if (!parsed.success) {
    return reply({ error: parsed.error.issues[0]?.message ?? 'Sprawdź dane w formularzu.' }, 400)
  }
  const input = { ...parsed.data, email: parsed.data.email.toLowerCase() }

  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { email: { equals: input.email } },
  })
  if (totalDocs > 0) return reply({ error: 'Użytkownik z tym adresem e-mail już istnieje.' }, 409)

  const user = await req.payload.create({
    collection: 'users',
    data: { ...input, password: randomBytes(32).toString('base64url') },
  })

  try {
    await sendInvitation(req, input)
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Nie udało się wysłać zaproszenia do panelu' })
    await req.payload.delete({ collection: 'users', id: user.id })
    return reply(
      {
        error: 'Nie udało się wysłać zaproszenia. Konto nie zostało utworzone – spróbuj ponownie.',
      },
      502,
    )
  }
  return reply({ status: 'invited' }, 201)
}

export const inviteUserEndpoint: Endpoint = {
  path: '/invite',
  method: 'post',
  handler: handleInvite,
}
