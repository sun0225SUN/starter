import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { routing } from '@/shared/i18n'

export { LocaleLayout as default } from '@/_app/ui/locale-layout'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = await getTranslations('site')

  return {
    applicationName: t('name'),
    title: {
      default: t('title'),
      template: `%s · ${t('name')}`,
    },
    description: t('description'),
    icons: {
      icon: '/favicon.ico',
    },
    openGraph: {
      type: 'website',
      locale: locale === 'zh' ? 'zh_CN' : 'en_US',
      siteName: t('name'),
      title: t('title'),
      description: t('description'),
    },
    twitter: {
      card: 'summary',
      title: t('title'),
      description: t('description'),
    },
  }
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}
