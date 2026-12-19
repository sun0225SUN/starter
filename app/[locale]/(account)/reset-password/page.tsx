import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ResetPassword } from '@/_pages/reset-password'

export const metadata: Metadata = {
  referrer: 'no-referrer',
  robots: { index: false },
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ResetPassword />
    </Suspense>
  )
}
