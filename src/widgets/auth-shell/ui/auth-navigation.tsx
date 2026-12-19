'use client'

import { createContext, useContext } from 'react'

export type AuthView = 'sign-in' | 'sign-up' | 'forgot-password'

export interface AuthNavigationValue {
  onNavigate?: (view: AuthView) => void
  onSuccess?: () => void
}

export const AuthNavigationContext = createContext<AuthNavigationValue>({})

export function useAuthNavigation() {
  return useContext(AuthNavigationContext)
}
