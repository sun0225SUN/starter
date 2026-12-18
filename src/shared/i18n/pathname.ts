import { routing } from './routing'

type Locale = (typeof routing.locales)[number]

export function splitLocalePath(pathname: string) {
  const locale = routing.locales.find(
    (item) => pathname === `/${item}` || pathname.startsWith(`/${item}/`),
  )

  if (!locale) return { locale: undefined, pathname }

  return {
    locale,
    pathname: pathname.slice(locale.length + 1) || '/',
  }
}

export function prefixPathname(pathname: string, locale?: Locale) {
  // next-intl normalizes the URL before the auth redirect runs.
  if (!locale || locale === routing.defaultLocale) return pathname
  return pathname === '/' ? `/${locale}` : `/${locale}${pathname}`
}
