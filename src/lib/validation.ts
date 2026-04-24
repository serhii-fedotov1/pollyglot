import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const signupSchema = z.object({
  displayName: z.string().min(1, 'Name is required').max(50, 'Name is too long'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address'),
})

export const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(50, 'Name is too long'),
  description: z.string().max(200, 'Description is too long').optional(),
  color: z.string().optional(),
  termLanguage: z.string().optional(),
})

export const wordSchema = z.object({
  term: z.string().min(1, 'Term is required').max(100, 'Term is too long'),
  translation: z.string().min(1, 'Translation is required').max(200, 'Translation is too long'),
  exampleSentence: z.string().max(300, 'Example sentence is too long').optional(),
  notes: z.string().max(300, 'Notes are too long').optional(),
})

export const bulkAddSchema = z.object({
  text: z.string().min(1, 'Enter at least one word pair'),
})

export const displayNameSchema = z.object({
  displayName: z.string().min(1, 'Name is required').max(50, 'Name is too long'),
})

export const changePasswordSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export type LoginInput = z.infer<typeof loginSchema>
export type SignupInput = z.infer<typeof signupSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type CategoryInput = z.infer<typeof categorySchema>
export type WordInput = z.infer<typeof wordSchema>
export type BulkAddInput = z.infer<typeof bulkAddSchema>
export type DisplayNameInput = z.infer<typeof displayNameSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
