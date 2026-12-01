import { z } from "zod";

export const loginSchema = z.object({
  username: z.string()
    .trim()
    .min(1, 'Username is required'),
  password: z.string()
    .trim()
    .min(1, 'Password is required'),
})

export const registerSchema = z.object({
  username: z.string()
    .trim()
    .min(1, 'Username is required')
    .max(30, 'Username is maximum 30 characters')
    .regex(/^[a-zA-Z][a-zA-Z0-9_]{2,15}$/),
  password: z.string()
    .trim()
    .min(8, 'Password minimum 8 characters')
    .max(128, 'Password maximum 128 characters')
})

export type AuthInput = z.infer<typeof loginSchema>
