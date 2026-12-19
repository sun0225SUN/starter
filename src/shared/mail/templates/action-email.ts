import { escapeHtml, type MailLocale } from '../locale'
import type { MailMessage } from '../send'
import { renderEmailLayout } from './layout'

export function renderActionEmail({
  locale,
  subject,
  body,
  actionLabel,
  actionUrl,
  secondaryLink,
  showRawUrl = true,
}: {
  locale: MailLocale
  subject: string
  body: string
  actionLabel: string
  actionUrl: string
  secondaryLink?: { label: string; url: string }
  showRawUrl?: boolean
}): MailMessage {
  const href = escapeHtml(actionUrl)
  const secondaryHtml = secondaryLink
    ? `<p style="margin:16px 0 0"><a style="color:#525252" href="${escapeHtml(secondaryLink.url)}">${escapeHtml(secondaryLink.label)}</a></p>`
    : ''
  const rawUrlHtml = showRawUrl
    ? `<p style="font-size:12px;word-break:break-all;color:#666;margin:16px 0 0">${href}</p>`
    : ''

  const contentHtml = `<h1 style="font-size:22px;margin:16px 0 8px">${escapeHtml(subject)}</h1>
<p style="margin:12px 0">${escapeHtml(body)}</p>
<p style="margin:20px 0 0"><a style="display:inline-block;background:#171717;color:white;border-radius:8px;padding:10px 20px;font-weight:600;text-decoration:none" href="${href}">${escapeHtml(actionLabel)}</a></p>
${secondaryHtml}${rawUrlHtml}`

  const text = [
    subject,
    body,
    actionUrl,
    ...(secondaryLink ? [secondaryLink.url] : []),
  ].join('\n\n')

  return {
    subject,
    html: renderEmailLayout({
      locale,
      title: subject,
      contentHtml,
      maxWidth: 440,
    }),
    text,
  }
}
