import { CircleAlert } from 'lucide-react'

export function FormAlert({ message }: { message: string }) {
  return (
    <div
      role='alert'
      className='border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm'
    >
      <CircleAlert aria-hidden='true' className='mt-0.5 size-4 shrink-0' />
      <span className='min-w-0 text-pretty wrap-anywhere'>{message}</span>
    </div>
  )
}
