import { emailColors, escapeHtml } from './layout'

export type EmailField = {
  label: string
  value: string
  href?: string
}

export type EmailButton = {
  label: string
  href: string
  variant?: 'primary' | 'secondary'
}

export function emailLink(href: string, label: string, { nowrap = false } = {}): string {
  const wrap = nowrap ? 'white-space:nowrap;' : ''
  return `<a href="${escapeHtml(href)}" class="email-link" style="color:${emailColors.link};text-decoration:underline;${wrap}">${escapeHtml(label)}</a>`
}

export function emailTitle(text: string): string {
  return `<h1 class="email-title email-text" style="margin:0 0 16px;font-size:23px;line-height:1.3;font-weight:700;color:${emailColors.text};">${escapeHtml(text)}</h1>`
}

export function emailParagraph(html: string): string {
  return `<p class="email-text" style="margin:0 0 14px;font-size:16px;line-height:1.55;color:${emailColors.text};">${html}</p>`
}

export function sectionHeading(text: string): string {
  return `<h2 class="email-text" style="margin:26px 0 8px;font-size:17px;line-height:1.35;font-weight:700;color:${emailColors.text};">${escapeHtml(text)}</h2>`
}

function buttonStyle(variant: EmailButton['variant']): string {
  const common =
    'display:inline-block;padding:13px 22px;border-radius:2px;font-size:16px;font-weight:700;line-height:1.2;text-decoration:none;'
  if (variant === 'secondary') {
    return `${common}border:2px solid ${emailColors.text};color:${emailColors.text};background-color:transparent;`
  }
  return `${common}border:2px solid ${emailColors.accent};color:${emailColors.text};background-color:${emailColors.accent};`
}

export function emailButtons(buttons: EmailButton[]): string {
  const cells = buttons
    .map(
      ({ label, href, variant = 'primary' }) =>
        `<td class="btn-cell" style="padding:0 10px 10px 0;"><a href="${escapeHtml(href)}" class="btn${variant === 'secondary' ? ' btn-secondary' : ''}" style="${buttonStyle(variant)}">${escapeHtml(label)}</a></td>`,
    )
    .join('')
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 14px;"><tr>${cells}</tr></table>`
}

function fieldValue({ value, href }: EmailField): string {
  return href ? emailLink(href, value, { nowrap: href.startsWith('tel:') }) : escapeHtml(value)
}

export function emailFields(fields: EmailField[], size: 'normal' | 'small' = 'normal'): string {
  const valueSize = size === 'small' ? '14px' : '16px'
  const labelSize = size === 'small' ? '13px' : '14px'
  const rows = fields
    .map(
      (field) =>
        `<tr><td class="field-label email-muted" valign="top" style="width:150px;min-width:130px;padding:7px 16px 7px 0;white-space:nowrap;vertical-align:top;font-size:${labelSize};line-height:1.45;color:${emailColors.muted};">${escapeHtml(field.label)}</td><td class="field-value" valign="top" style="padding:7px 0;vertical-align:top;font-size:${valueSize};line-height:1.5;color:${emailColors.text};word-break:break-word;overflow-wrap:anywhere;">${fieldValue(field)}</td></tr>`,
    )
    .join('')
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">${rows}</table>`
}

export function messageHtml(message: string): string {
  return escapeHtml(message.replace(/\r\n?/g, '\n')).replace(/\n/g, '<br>')
}

export function emailMessage(message: string): string {
  return `<div class="email-message email-text" style="margin:0 0 8px;padding:14px 16px;background-color:${emailColors.messageBg};border-left:3px solid ${emailColors.accent};font-size:16px;line-height:1.6;color:${emailColors.text};white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;">${messageHtml(message)}</div>`
}

export function emailRule(): string {
  return `<hr class="email-rule" style="margin:28px 0 0;border:0;border-top:1px solid ${emailColors.line};">`
}

export function textFields(fields: EmailField[]): string[] {
  return fields.map(({ label, value }) => `${label}: ${value}`)
}
