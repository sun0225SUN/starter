'use client'

import Script from 'next/script'
import { env } from '@/env'
import { usePathname } from '@/shared/i18n/navigation'

function umamiOrigin() {
  const host = env.NEXT_PUBLIC_UMAMI_HOST?.replace(/\/$/, '')
  if (!host) return ''
  return host.startsWith('http://') || host.startsWith('https://')
    ? host
    : `https://${host}`
}

export function UmamiAnalytics() {
  const pathname = usePathname()
  // A reset link contains a private, single-use token.
  if (process.env.NODE_ENV === 'development' || pathname === '/reset-password')
    return null

  const websiteId = env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
  const origin = umamiOrigin()
  if (!websiteId || !origin) return null

  return (
    <>
      <Script
        defer
        src={`${origin}/recorder.js`}
        data-website-id={websiteId}
        strategy='afterInteractive'
      />
      <Script
        defer
        src={`${origin}/script.js`}
        data-website-id={websiteId}
        strategy='afterInteractive'
      />
    </>
  )
}
