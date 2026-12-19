import 'server-only'

import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { getSessionCookie } from 'better-auth/cookies'
import { nextCookies } from 'better-auth/next-js'
import { headers } from 'next/headers'
import { after } from 'next/server'
import { env } from '@/env'
import { db } from '@/shared/db'
import { authSchema } from '@/shared/db/schema/auth'
import { mailConfigured, sendAuthEmail } from './email'
import {
  maxPasswordLength,
  minPasswordLength,
  passwordSchema,
} from './password'
import { buildSocialAuth } from './providers'
import { DEFAULT_USER_ROLE } from './roles'

const socialAuth = buildSocialAuth({
  googleClientId: env.GOOGLE_CLIENT_ID,
  googleClientSecret: env.GOOGLE_CLIENT_SECRET,
  githubClientId: env.GITHUB_CLIENT_ID,
  githubClientSecret: env.GITHUB_CLIENT_SECRET,
})

export const enabledSocialProviders = socialAuth.providers

function scheduleWelcomeEmail(
  user: { email: string; name?: string | null },
  request?: Request,
) {
  if (!mailConfigured) return
  after(async () => {
    try {
      await sendAuthEmail(
        user.email,
        { type: 'welcome', name: user.name ?? undefined },
        request,
      )
    } catch (error) {
      console.error('Welcome email failed', error)
    }
  })
}

export const auth = betterAuth({
  appName: 'Starter',
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.BETTER_AUTH_URL],
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: authSchema,
  }),
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: DEFAULT_USER_ROLE,
        input: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 3600,
    sendResetPassword: ({ user, url }, request) =>
      sendAuthEmail(user.email, { type: 'reset', url }, request),
    async onExistingUserSignUp({ user }, request): Promise<void> {
      if (user.emailVerified) {
        await sendAuthEmail(user.email, { type: 'existing' }, request)
      } else {
        await auth.api.sendVerificationEmail({
          body: { email: user.email },
          request,
        })
      }
    },
    minPasswordLength,
    maxPasswordLength,
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: mailConfigured,
    autoSignInAfterVerification: true,
    expiresIn: 3600,
    sendVerificationEmail: ({ user, url }, request) =>
      sendAuthEmail(user.email, { type: 'verify', url }, request),
    afterEmailVerification: async (user, request) => {
      scheduleWelcomeEmail(user, request)
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user, context) => {
          if (user.emailVerified) {
            scheduleWelcomeEmail(user, context?.request)
          }
        },
      },
    },
  },
  advanced: { backgroundTasks: { handler: (task) => after(task) } },
  hooks: {
    after: createAuthMiddleware(async ({ path, context }) => {
      if (
        !mailConfigured &&
        path === '/sign-in/email' &&
        context.returned instanceof APIError &&
        context.returned.body?.code === 'EMAIL_NOT_VERIFIED'
      ) {
        context.returned = Response.json(
          { message: 'Email unavailable' },
          { status: 503 },
        )
      }
    }),
    before: createAuthMiddleware(async ({ path, body }) => {
      if (
        !mailConfigured &&
        [
          '/sign-up/email',
          '/request-password-reset',
          '/send-verification-email',
        ].includes(path)
      ) {
        throw new APIError('SERVICE_UNAVAILABLE', {
          message: 'Email unavailable',
        })
      }
      if (
        (path === '/sign-up/email' &&
          !passwordSchema.safeParse(body?.password).success) ||
        (path === '/reset-password' &&
          !passwordSchema.safeParse(body?.newPassword).success)
      ) {
        throw new APIError('BAD_REQUEST', {
          message: 'Password does not meet the requirements.',
        })
      }
    }),
  },
  socialProviders: socialAuth.socialProviders,
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: socialAuth.providers,
    },
  },
  plugins: [nextCookies()],
})

export async function getSession() {
  return auth.api.getSession({ headers: await headers() })
}

export async function hasValidSession(): Promise<boolean> {
  const requestHeaders = await headers()
  if (getSessionCookie(requestHeaders) === null) return false

  const session = await auth.api.getSession({
    headers: requestHeaders,
    query: { disableRefresh: true },
  })
  return session !== null
}

export type Session = typeof auth.$Infer.Session
