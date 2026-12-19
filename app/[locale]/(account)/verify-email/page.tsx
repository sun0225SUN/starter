import { Suspense } from 'react'
import { VerifyEmail } from '@/_pages/verify-email'

export default function Page({
  searchParams,
}: PageProps<'/[locale]/verify-email'>) {
  return (
    <Suspense fallback={null}>
      <VerifyEmail searchParams={searchParams} />
    </Suspense>
  )
}
