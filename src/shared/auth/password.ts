import { z } from 'zod'

export const minPasswordLength = 8
export const maxPasswordLength = 128

const requirements = [
  {
    message: 'password-length',
    test: (value: string) =>
      value.length >= minPasswordLength && value.length <= maxPasswordLength,
  },
  {
    message: 'password-uppercase',
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    message: 'password-lowercase',
    test: (value: string) => /[a-z]/.test(value),
  },
  { message: 'password-number', test: (value: string) => /[0-9]/.test(value) },
] as const

export const passwordSteps = requirements.map(({ message }) => message)

export const passwordSchema = requirements.reduce(
  (schema, rule) => schema.refine(rule.test, { error: rule.message }),
  z.string(),
)

export function passwordProgress(password: string) {
  const missing = requirements.filter((rule) => !rule.test(password))
  return {
    total: requirements.length,
    completed: requirements.length - missing.length,
    next: missing[0]?.message,
  }
}
