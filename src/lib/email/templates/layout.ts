export type EmailContent = {
  subject: string
  html: string
  text: string
}

export const emailColors = {
  page: '#f5f3ee',
  card: '#ffffff',
  text: '#131313',
  muted: '#55595f',
  line: '#e3dfd6',
  accent: '#cba36d',
  link: '#8a6a3a',
  messageBg: '#f8f6f1',
} as const

export const emailFont = "Arial, 'Helvetica Neue', Helvetica, sans-serif"

const htmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character]!)
}

const darkModeRules = `
.email-page { background-color: #131313 !important; }
.email-card { background-color: #1f1f1f !important; border-color: #3a3a3a !important; }
.email-text, .email-text p, .email-text td, .field-value { color: #f5f3ee !important; }
.email-muted, .field-label { color: #d6d2c8 !important; }
.email-message { background-color: #2a2a2a !important; color: #f5f3ee !important; border-color: #cba36d !important; }
.email-link { color: #e6c48f !important; }
.email-rule { border-color: #3a3a3a !important; }
.btn-secondary { color: #f5f3ee !important; border-color: #f5f3ee !important; }`

const styles = `
:root { color-scheme: light dark; supported-color-schemes: light dark; }
body { margin: 0; padding: 0; width: 100% !important; -webkit-text-size-adjust: 100%; }
a { text-decoration: underline; }
@media (prefers-color-scheme: dark) {${darkModeRules}
}
[data-ogsc] .email-page { background-color: #131313 !important; }
[data-ogsc] .email-card { background-color: #1f1f1f !important; }
[data-ogsc] .email-text, [data-ogsc] .field-value { color: #f5f3ee !important; }
[data-ogsc] .email-muted, [data-ogsc] .field-label { color: #d6d2c8 !important; }
[data-ogsc] .email-message { background-color: #2a2a2a !important; color: #f5f3ee !important; }
[data-ogsc] .email-link { color: #e6c48f !important; }
@media only screen and (max-width: 600px) {
  .email-outer { padding: 0 !important; }
  .email-card { padding: 20px 16px !important; border-left: 0 !important; border-right: 0 !important; }
  .field-label, .field-value { display: block !important; width: 100% !important; box-sizing: border-box; }
  .field-label { padding: 12px 0 2px !important; font-size: 13px !important; white-space: normal !important; }
  .field-value { padding: 0 0 2px !important; }
  .btn-cell { display: block !important; width: 100% !important; padding: 0 0 10px !important; }
  .btn { display: block !important; text-align: center !important; }
  .email-title { font-size: 21px !important; }
}`

export type EmailDocumentOptions = {
  title: string
  preheader: string
  body: string
}

export function emailDocument({ title, preheader, body }: EmailDocumentOptions): string {
  return `<!doctype html>
<html lang="pl" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(title)}</title>
<style>${styles}</style>
</head>
<body class="email-page" style="margin:0;padding:0;background-color:${emailColors.page};" bgcolor="${emailColors.page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="email-page" bgcolor="${emailColors.page}" style="background-color:${emailColors.page};">
<tr><td align="center" class="email-outer" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td class="email-card email-text" bgcolor="${emailColors.card}" style="background-color:${emailColors.card};border:1px solid ${emailColors.line};border-top:3px solid ${emailColors.accent};padding:28px;font-family:${emailFont};font-size:16px;line-height:1.55;color:${emailColors.text};">
${body}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`
}
