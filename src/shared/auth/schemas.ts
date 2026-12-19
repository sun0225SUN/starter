import { z } from 'zod'
import { passwordSchema } from './password'

export const signInSchema = z.object({
  email: z.email({ error: 'email-invalid' }),
  password: z.string().min(1, { error: 'password-required' }),
})

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: 'name-length' })
    .max(50, { error: 'name-length' }),
  email: z.email({ error: 'email-invalid' }),
  password: passwordSchema,
})

export const forgotPasswordSchema = z.object({
  email: z.email({ error: 'email-invalid' }),
})
