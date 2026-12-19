'use client'

import { createAuthClient } from 'better-auth/react'

export const {
  signIn,
  signOut,
  signUp,
  requestPasswordReset,
  resetPassword,
  sendVerificationEmail,
} = createAuthClient()
