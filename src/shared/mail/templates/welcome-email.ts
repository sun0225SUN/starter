import { escapeHtml, type MailLocale } from '../locale'
import type { MailMessage } from '../send'
import { renderEmailLayout } from './layout'

const copyByLocale = {
  en: {
    subject: 'Welcome to Starter',
    greeting: (name: string) => (name ? `Hi ${name},` : 'Hi there,'),
    intro:
      'Thanks for joining Starter! Your account is ready and you can jump straight into your workspace.',
    highlightsTitle: 'Here’s what’s ready for you:',
    highlights: [
      'Protected workspace — access your dashboard and manage your account securely.',
      'Themes & languages — switch seamlessly between light/dark mode and English/Chinese.',
      'Quick navigation — press ⌘K or Ctrl+K anywhere to open the command palette.',
    ],
    cta: 'Open dashboard',
    closing:
      'Have questions or feedback? Feel free to reply to this email anytime.',
    signOff: 'All the best,',
    team: 'The Starter Team',
  },
  zh: {
    subject: '欢迎加入 Starter',
    greeting: (name: string) => (name ? `你好，${name}：` : '你好：'),
    intro:
      '感谢加入 Starter！你的账号已准备就绪，现在就可以进入工作台开始使用。',
    highlightsTitle: '以下功能已为你准备好：',
    highlights: [
      '安全的工作空间 — 进入控制台管理你的账号与会话。',
      '主题与多语言 — 随时在浅色/深色主题与中英文界面之间无缝切换。',
      '快捷命令面板 — 在任意页面按 ⌘K 或 Ctrl+K 即可快速跳转和执行操作。',
    ],
    cta: '进入控制台',
    closing: '如果你有任何问题或建议，随时直接回复这封邮件即可。',
    signOff: '祝使用愉快，',
    team: 'Starter 团队',
  },
} as const

export function renderWelcomeEmail({
  locale,
  name,
  dashboardUrl,
}: {
  locale: MailLocale
  name?: string
  dashboardUrl: string
}): MailMessage {
  const copy = copyByLocale[locale]
  const greetingText = copy.greeting(name?.trim() ?? '')
  const href = escapeHtml(dashboardUrl)
  const listHtml = copy.highlights
    .map((item) => `<li style="margin-bottom:8px">${escapeHtml(item)}</li>`)
    .join('')

  const contentHtml = `<h1 style="font-size:22px;margin:16px 0 8px">${escapeHtml(copy.subject)}</h1>
<p style="margin:12px 0">${escapeHtml(greetingText)}</p>
<p style="margin:12px 0">${escapeHtml(copy.intro)}</p>
<p style="margin:20px 0 8px;font-weight:600">${escapeHtml(copy.highlightsTitle)}</p>
<ul style="margin:0;padding-left:20px;color:#404040">${listHtml}</ul>
<p style="margin:24px 0"><a style="display:block;background:#171717;color:white;border-radius:10px;padding:12px 20px;text-align:center;font-weight:600;text-decoration:none" href="${href}">${escapeHtml(copy.cta)}</a></p>
<p style="color:#525252;margin:16px 0">${escapeHtml(copy.closing)}</p>
<hr style="border:none;border-top:1px solid #eaeaea;margin:24px 0">
<p style="margin:0;color:#525252">${escapeHtml(copy.signOff)}<br><strong style="color:#171717">${escapeHtml(copy.team)}</strong></p>`

  const text = [
    copy.subject,
    greetingText,
    copy.intro,
    [copy.highlightsTitle, ...copy.highlights.map((item) => `- ${item}`)].join(
      '\n',
    ),
    `${copy.cta}: ${dashboardUrl}`,
    copy.closing,
    `${copy.signOff}\n${copy.team}`,
  ].join('\n\n')

  return {
    subject: copy.subject,
    html: renderEmailLayout({
      locale,
      title: copy.subject,
      contentHtml,
      maxWidth: 480,
    }),
    text,
  }
}
