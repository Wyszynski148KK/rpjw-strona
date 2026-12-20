import { emailDocument, escapeHtml } from './layout'
import { emailButtons, emailLink, emailParagraph, emailTitle } from './parts'

import type { EmailContent } from './layout'

export type AccountAccessData = {
  name?: string | null
  resetUrl: string
  siteHost: string
  validHours: number
}

type AccessEmailCopy = {
  subject: string
  title: string
  intro: string
  button: string
  ignore: string
}

function validity(hours: number): string {
  if (hours === 1) return 'Link jest ważny przez godzinę.'
  return `Link jest ważny przez ${hours} godz.`
}

function accessEmail(copy: AccessEmailCopy, data: AccountAccessData): EmailContent {
  const greeting = data.name ? `Dzień dobry, ${data.name}` : 'Dzień dobry'
  const html = emailDocument({
    title: copy.subject,
    preheader: copy.intro,
    body: [
      emailTitle(copy.title),
      emailParagraph(`${escapeHtml(greeting)},`),
      emailParagraph(escapeHtml(copy.intro)),
      emailButtons([{ label: copy.button, href: data.resetUrl }]),
      emailParagraph(escapeHtml(validity(data.validHours))),
      emailParagraph(
        `Jeśli przycisk nie działa, skopiuj ten adres do przeglądarki: ${emailLink(data.resetUrl, data.resetUrl)}`,
      ),
      emailParagraph(escapeHtml(copy.ignore)),
    ].join('\n'),
  })
  const text = [
    copy.title,
    '',
    `${greeting},`,
    copy.intro,
    '',
    `${copy.button}: ${data.resetUrl}`,
    validity(data.validHours),
    '',
    copy.ignore,
  ].join('\n')
  return { subject: copy.subject, html, text }
}

export function passwordResetEmail(data: AccountAccessData): EmailContent {
  return accessEmail(
    {
      subject: `Reset hasła do panelu ${data.siteHost}`,
      title: 'Reset hasła',
      intro: `Otrzymaliśmy prośbę o ustawienie nowego hasła do panelu strony ${data.siteHost}.`,
      button: 'Ustaw nowe hasło',
      ignore:
        'Jeśli to nie Ty prosisz o zmianę hasła, zignoruj tę wiadomość – hasło pozostanie bez zmian.',
    },
    data,
  )
}

export function userInvitationEmail(data: AccountAccessData): EmailContent {
  return accessEmail(
    {
      subject: `Zaproszenie do panelu ${data.siteHost}`,
      title: 'Zaproszenie do panelu',
      intro: `Utworzono dla Ciebie konto w panelu strony ${data.siteHost}. Ustaw hasło, aby się zalogować.`,
      button: 'Ustaw hasło',
      ignore: 'Jeśli nie spodziewasz się tej wiadomości, zignoruj ją.',
    },
    data,
  )
}
