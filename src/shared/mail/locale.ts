import { routing } from '@/shared/i18n'
import { splitLocalePath } from '@/shared/i18n/pathname'

export type MailLocale = (typeof routing.locales)[number]

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function resolveMailLocale(request?: Request): MailLocale {
  const referrer = request?.headers.get('referer')
  if (referrer && URL.canParse(referrer)) {
    return (
      splitLocalePath(new URL(referrer).pathname).locale ??
      routing.defaultLocale
    )
  }
  const cookie = request?.headers.get('cookie') ?? ''
  return /(?:^|;\s*)NEXT_LOCALE=zh(?:;|$)/.test(cookie)
    ? 'zh'
    : routing.defaultLocale
}
