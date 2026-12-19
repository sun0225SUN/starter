import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { Resend } from 'resend'
import { env } from '@/env'

export interface MailMessage {
  subject: string
  html: string
  text: string
}

export const mailConfigured =
  env.NODE_ENV !== 'production' ||
  Boolean(env.RESEND_API_KEY && env.RESEND_EMAIL_DOMAIN)

export async function sendMail({
  to,
  message,
  previewTag = 'mail',
}: {
  to: string
  message: MailMessage
  previewTag?: string
}) {
  if (!mailConfigured) throw new Error('Resend is not configured')

  if (!env.RESEND_API_KEY) {
    const directory = '.local/mail'
    await mkdir(directory, { recursive: true, mode: 0o700 })
    const file = `${directory}/${Date.now()}-${previewTag}-${randomUUID()}.html`
    await writeFile(file, message.html, { mode: 0o600 })
    console.info('Local email preview', file)
    return
  }

  const from = env.RESEND_EMAIL_DOMAIN
    ? `noreply@${env.RESEND_EMAIL_DOMAIN}`
    : 'onboarding@resend.dev'

  const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
    from: `Starter <${from}>`,
    to,
    ...message,
  })
  if (error) throw new Error(`Resend delivery failed (${error.name})`)
}
