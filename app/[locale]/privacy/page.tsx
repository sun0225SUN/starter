import { getTranslations } from 'next-intl/server'
import { LegalPage } from '@/_pages/legal'

export async function generateMetadata() {
  const t = await getTranslations('legal')
  return { title: t('privacy.title') }
}

export default function Page() {
  return <LegalPage document='privacy' />
}
