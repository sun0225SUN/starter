import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { Resend } from 'resend'
import { env } from '@/env'
import { routing } from '@/shared/i18n'
import { prefixPathname, splitLocalePath } from '@/shared/i18n/pathname'

const messages = {
  en: {
    verify: [
      'Verify your email for Starter',
      'Confirm your email address to finish signing up. This link expires in one hour.',
      'Verify email',
    ],
    reset: [
      'Reset your Starter password',
      'Choose a new password within one hour. If you didn’t request a reset, you can ignore this email.',
      'Reset password',
    ],
    existing: [
      'You already have a Starter account',
      'Someone tried to sign up with this email. If that was you, sign in or reset your password. Otherwise you can ignore this message.',
      'Sign in',
    ],
    forgot: 'Forgot password?',
  },
  zh: {
    verify: [
      '验证你的 Starter 邮箱',
      '请在一小时内点击下方按钮，完成邮箱验证和注册。',
      '验证邮箱',
    ],
    reset: [
      '重置你的 Starter 密码',
      '请在一小时内设置新密码。如果你没有申请重置密码，请忽略此邮件。',
      '重置密码',
    ],
    existing: [
      '你已有 Starter 账号',
      '有人尝试用此邮箱注册。如果是你本人，请直接登录或重置密码。否则请忽略此邮件。',
      '登录',
    ],
    forgot: '忘记密码？',
  },
} as const

type Mail = { type: 'verify' | 'reset'; url: string } | { type: 'existing' }

function mailLocale(request?: Request) {
  const referrer = request?.headers.get('referer')
  if (referrer && URL.canParse(referrer)) {
    return (
      splitLocalePath(new URL(referrer).pathname).locale ??
      routing.defaultLocale
    )
  }
  const cookie = request?.headers.get('cookie') ?? ''
  return /(?:^|;\s*)NEXT_LOCALE=zh(?:;|$)/.test(cookie)
    ? 'zh'
    : routing.defaultLocale
}

export function authEmail(mail: Mail, request?: Request) {
  const locale = mailLocale(request)
  const [subject, body, label] = messages[locale][mail.type]
  const origin = new URL(env.BETTER_AUTH_URL).origin
  const url =
    mail.type === 'existing'
      ? new URL(prefixPathname('/sign-in', locale), origin)
      : new URL(mail.url)
  if (mail.type !== 'existing') {
    const path = mail.type === 'verify' ? '/verify-email' : '/reset-password'
    url.searchParams.set('callbackURL', prefixPathname(path, locale))
  }
  const href = url.href.replaceAll('&', '&amp;')
  const forgot = origin + prefixPathname('/forgot-password', locale)
  const existing = mail.type === 'existing'
  const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>${subject}</title></head>
<body style="background:#f5f5f5;padding:32px 12px;font:15px/1.6 Arial,sans-serif;color:#171717">
<main style="max-width:440px;margin:auto;background:white;border:1px solid #ddd;border-radius:16px;padding:28px">
<strong>⌘ Starter</strong><h1 style="font-size:22px">${subject}</h1><p>${body}</p>
<p><a style="display:inline-block;background:#171717;color:white;border-radius:8px;padding:10px 20px;text-decoration:none" href="${href}">${label}</a></p>
${existing ? `<a href="${forgot}">${messages[locale].forgot}</a>` : `<p style="font-size:12px;word-break:break-all;color:#666">${href}</p>`}
</main></body></html>`
  return {
    subject,
    html,
    text: [subject, body, url.href, ...(existing ? [forgot] : [])].join('\n\n'),
  }
}

export const mailConfigured =
  env.NODE_ENV !== 'production' ||
  Boolean(env.RESEND_API_KEY && env.RESEND_EMAIL_DOMAIN)

export async function sendAuthEmail(to: string, mail: Mail, request?: Request) {
  if (!mailConfigured) throw new Error('Resend is not configured')
  const content = authEmail(mail, request)
  if (!env.RESEND_API_KEY) {
    const directory = '.local/mail'
    await mkdir(directory, { recursive: true, mode: 0o700 })
    const file = `${directory}/${Date.now()}-${mail.type}-${randomUUID()}.html`
    await writeFile(file, content.html, { mode: 0o600 })
    console.info('Local email preview', file)
    return
  }
  const from = env.RESEND_EMAIL_DOMAIN
    ? `noreply@${env.RESEND_EMAIL_DOMAIN}`
    : 'onboarding@resend.dev'
  const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
    from: `Starter <${from}>`,
    to,
    ...content,
  })
  if (error) throw new Error(`Resend delivery failed (${error.name})`)
}
