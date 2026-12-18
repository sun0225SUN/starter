import { z } from 'zod'

export const signInSchema = z.object({
  email: z.email({ error: 'email-invalid' }),
  password: z.string().min(1, { error: 'password-required' }),
})
