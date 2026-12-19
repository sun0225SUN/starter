import { expect, it, vi } from 'vitest'
import { authEmail, sendAuthEmail } from './email'

const send = vi.hoisted(() => vi.fn())
vi.mock('resend', () => ({
  Resend: class {
    emails = { send }
  },
}))
vi.mock('@/env', () => ({
  env: {
    BETTER_AUTH_URL: 'https://starter.example',
    RESEND_API_KEY: 'test',
    RESEND_EMAIL_DOMAIN: 'mail.example',
    NODE_ENV: 'production',
  },
}))

it('keeps the verification token and replaces untrusted callbacks with the localized result page', () => {
  const request = new Request('https://starter.example', {
    headers: { referer: 'https://starter.example/zh/sign-up' },
  })
  const message = authEmail(
    {
      type: 'verify',
      url: 'https://starter.example/api/auth/verify-email?token=abc&callbackURL=https://other.example',
    },
    request,
  )
  expect(message.subject).toContain('验证')
  expect(message.text).toContain('token=abc&callbackURL=%2Fzh%2Fverify-email')
  expect(message.html).toContain(
    'token=abc&amp;callbackURL=%2Fzh%2Fverify-email',
  )
  expect(message.html).not.toContain('other.example')
})

it('uses the configured origin for existing account notices', () => {
  const message = authEmail(
    { type: 'existing' },
    new Request('https://other.example', {
      headers: { cookie: 'NEXT_LOCALE=zh' },
    }),
  )
  expect(message.text).toContain('https://starter.example/zh/sign-in')
  expect(message.text).toContain('https://starter.example/zh/forgot-password')
})

it('delivers HTML and text through Resend and reports rejected messages', async () => {
  const mail = {
    type: 'reset',
    url: 'https://starter.example/api/auth/reset-password/key',
  } as const
  send
    .mockResolvedValueOnce({ error: null })
    .mockResolvedValueOnce({ error: { name: 'validation_error' } })
  await sendAuthEmail('test@example.com', mail)
  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({
      from: 'Starter <noreply@mail.example>',
      to: 'test@example.com',
      text: expect.stringContaining('/key?callbackURL=%2Freset-password'),
      html: expect.stringContaining('Reset password'),
    }),
  )
  await expect(sendAuthEmail('test@example.com', mail)).rejects.toThrow(
    'validation_error',
  )
})

it('renders localized welcome emails and escapes user names in HTML', () => {
  const en = authEmail({ type: 'welcome', name: 'Alice <Admin>' })
  expect(en.subject).toBe('Welcome to Starter')
  expect(en.html).toContain('Hi Alice &lt;Admin&gt;,')
  expect(en.html).not.toContain('<Admin>')
  expect(en.text).toContain('https://starter.example/dashboard')

  const zh = authEmail(
    { type: 'welcome', name: '小明' },
    new Request('https://starter.example', {
      headers: { cookie: 'NEXT_LOCALE=zh' },
    }),
  )
  expect(zh.subject).toBe('欢迎加入 Starter')
  expect(zh.html).toContain('你好，小明：')
  expect(zh.text).toContain('https://starter.example/zh/dashboard')
})
