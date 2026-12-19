import type { ReactNode } from 'react'
import { Card, CardDescription, CardHeader } from '@/shared/ui/card'

export function AuthFormCard({
  children,
  title,
  description,
}: {
  children: ReactNode
  title: string
  description: string
}) {
  return (
    <Card className='ring-foreground/10 w-full overflow-hidden border-0 pb-0 text-sm shadow-none ring-1'>
      <CardHeader className='gap-1 text-center'>
        <h1 className='text-xl font-semibold tracking-tight'>{title}</h1>
        <CardDescription className='text-balance wrap-anywhere'>
          {description}
        </CardDescription>
      </CardHeader>
      {children}
    </Card>
  )
}
