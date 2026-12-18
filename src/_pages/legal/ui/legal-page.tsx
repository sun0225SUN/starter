import { ArrowLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/shared/i18n/navigation'

export function LegalPage({ document }: { document: 'terms' | 'privacy' }) {
  const t = useTranslations('legal')
  const site = useTranslations('site')
  return (
    <main className='bg-muted min-h-svh px-5 py-10 sm:py-16'>
      <div className='mx-auto max-w-2xl'>
        <Link
          href='/sign-in'
          className='text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-2 text-sm'
        >
          <ArrowLeft aria-hidden='true' className='size-4' />
          {t('back')}
        </Link>
        <article className='bg-card ring-foreground/10 space-y-7 rounded-xl p-6 ring-1 sm:p-10'>
          <header className='space-y-2 border-b pb-6'>
            <p className='text-muted-foreground text-sm'>
              {site('name')} · {t('draft')}
            </p>
            <h1 className='text-3xl font-semibold tracking-tight'>
              {t(`${document}.title`)}
            </h1>
          </header>
          {([1, 2, 3] as const).map((number) => (
            <section key={number} className='space-y-2'>
              <h2 className='font-semibold'>
                {t(`${document}.heading${number}`)}
              </h2>
              <p className='text-muted-foreground text-sm leading-6'>
                {t(`${document}.body${number}`)}
              </p>
            </section>
          ))}
          <footer className='border-t pt-5 text-sm underline underline-offset-4'>
            {document === 'terms' ? (
              <Link href='/privacy'>{t('privacy.title')}</Link>
            ) : (
              <Link href='/terms'>{t('terms.title')}</Link>
            )}
          </footer>
        </article>
      </div>
    </main>
  )
}
