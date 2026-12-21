import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import {
  inquiryAutoReplyEmail,
  inquiryNotificationEmail,
  passwordResetEmail,
  userInvitationEmail,
} from '@/lib/email/templates'
import {
  accountAccessSample,
  autoReplySample,
  longMessageSample,
  notificationSample,
} from '@/lib/email/templates/sampleData'

import type { EmailContent } from '@/lib/email/templates'

const outputDir = path.join(process.cwd(), 'email-previews')

const variants: Array<{ file: string; title: string; email: EmailContent }> = [
  {
    file: 'powiadomienie-pelne',
    title: 'Powiadomienie – wszystkie pola',
    email: inquiryNotificationEmail(notificationSample),
  },
  {
    file: 'powiadomienie-bez-telefonu',
    title: 'Powiadomienie – bez telefonu i tematu (strona główna)',
    email: inquiryNotificationEmail({
      ...notificationSample,
      phone: null,
      topic: null,
      sourceLabel: 'Strona główna',
    }),
  },
  {
    file: 'powiadomienie-dluga-wiadomosc',
    title: 'Powiadomienie – długa wiadomość',
    email: inquiryNotificationEmail({ ...notificationSample, message: longMessageSample }),
  },
  {
    file: 'potwierdzenie-pelne',
    title: 'Potwierdzenie dla nadawcy – wszystkie pola',
    email: inquiryAutoReplyEmail(autoReplySample),
  },
  {
    file: 'potwierdzenie-dluga-wiadomosc',
    title: 'Potwierdzenie dla nadawcy – długa wiadomość, bez tematu',
    email: inquiryAutoReplyEmail({ ...autoReplySample, topic: null, message: longMessageSample }),
  },
  {
    file: 'reset-hasla',
    title: 'Panel – reset hasła',
    email: passwordResetEmail(accountAccessSample),
  },
  {
    file: 'zaproszenie',
    title: 'Panel – zaproszenie użytkownika',
    email: userInvitationEmail({ ...accountAccessSample, validHours: 72 }),
  },
]

function forceDarkMode(html: string): string {
  return html.replace('@media (prefers-color-scheme: dark) {', '@media all {')
}

function escapeText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;')
}

function frame(src: string, width: number, label: string): string {
  return `<figure><figcaption>${label}</figcaption><iframe src="${src}" style="width:${width}px;height:900px;border:1px solid #ccc;background:#fff"></iframe></figure>`
}

mkdirSync(outputDir, { recursive: true })
const sections = variants.map(({ file, title, email }) => {
  writeFileSync(path.join(outputDir, `${file}.html`), email.html)
  writeFileSync(path.join(outputDir, `${file}-ciemny.html`), forceDarkMode(email.html))
  writeFileSync(path.join(outputDir, `${file}.txt`), email.text)
  return `<section><h2>${escapeText(title)}</h2><p>Temat: <strong>${escapeText(email.subject)}</strong> · <a href="${file}.txt">wersja tekstowa</a></p><div class="row">${frame(`${file}.html`, 375, 'Telefon 375 px')}${frame(`${file}-ciemny.html`, 375, 'Telefon 375 px – tryb ciemny')}${frame(`${file}.html`, 720, 'Szeroki ekran 720 px')}</div></section>`
})
writeFileSync(
  path.join(outputDir, 'index.html'),
  `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Podgląd e-maili z formularza</title><style>body{font-family:Arial,sans-serif;margin:24px;background:#eee}.row{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start}figure{margin:0}figcaption{font-size:13px;margin-bottom:6px}section{margin-bottom:48px}</style></head><body><h1>Podgląd e-maili z formularza</h1>${sections.join('')}</body></html>`,
)
console.log(`Podgląd zapisany: ${path.join(outputDir, 'index.html')}`)
