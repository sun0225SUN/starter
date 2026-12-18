import { z } from 'zod'
import { passwordSchema } from '@/shared/auth/password'

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: 'name-length' })
    .max(50, { error: 'name-length' }),
  email: z.email({ error: 'email-invalid' }),
  password: passwordSchema,
})
