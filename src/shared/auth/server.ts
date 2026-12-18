import 'server-only'

import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { nextCookies } from 'better-auth/next-js'
import { headers } from 'next/headers'
import { env } from '@/env'
import { db } from '@/shared/db'
import { authSchema } from '@/shared/db/auth-schema'
import {
  maxPasswordLength,
  minPasswordLength,
  passwordSchema,
} from './password'
import { buildSocialAuth } from './providers'

const socialAuth = buildSocialAuth({
  googleClientId: env.GOOGLE_CLIENT_ID,
  googleClientSecret: env.GOOGLE_CLIENT_SECRET,
  githubClientId: env.GITHUB_CLIENT_ID,
  githubClientSecret: env.GITHUB_CLIENT_SECRET,
})

export const enabledSocialProviders = socialAuth.providers

export const auth = betterAuth({
  appName: 'Starter',
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.BETTER_AUTH_URL],
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: authSchema,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength,
    maxPasswordLength,
  },
  hooks: {
    before: createAuthMiddleware(async ({ path, body }) => {
      if (
        path === '/sign-up/email' &&
        !passwordSchema.safeParse(body?.password).success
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

export type Session = typeof auth.$Infer.Session
