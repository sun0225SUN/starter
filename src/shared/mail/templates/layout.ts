import { escapeHtml, type MailLocale } from '../locale'

export function renderEmailLayout({
  locale,
  title,
  contentHtml,
  maxWidth = 460,
}: {
  locale: MailLocale
  title: string
  contentHtml: string
  maxWidth?: number
}) {
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="background:#f5f5f5;padding:32px 12px;font:15px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#171717">
<main style="max-width:${maxWidth}px;margin:auto;background:white;border:1px solid #e5e5e5;border-radius:16px;padding:28px 32px">
<strong style="font-size:15px">⌘ Starter</strong>
${contentHtml}
</main></body></html>`
}
