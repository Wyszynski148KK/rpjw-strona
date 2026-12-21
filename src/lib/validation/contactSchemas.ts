import { z } from 'zod'

import {
  contactLimits,
  contactVariants,
  fullContactMessages,
  shortContactMessages,
} from './contact'

import type { ContactField, ContactFieldErrors } from './contact'

z.config({ jitless: true })

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '').replace(/^48/, '')
  return digits.length === 9
}

function requiredText(max: number, message: string) {
  return z.string().trim().min(1, message).max(max, message)
}

function emailField(message: string) {
  return z
    .string()
    .trim()
    .max(contactLimits.email, message)
    .pipe(z.email({ error: message }))
}

function consentField(message: string) {
  return z.boolean().refine((value) => value, message)
}

export const fullContactSchema = z.object({
  name: requiredText(contactLimits.name, fullContactMessages.name),
  phone: z
    .string()
    .trim()
    .max(contactLimits.phone, fullContactMessages.phone)
    .refine((value) => value === '' || isValidPhone(value), fullContactMessages.phone),
  email: emailField(fullContactMessages.email),
  topic: requiredText(contactLimits.topic, fullContactMessages.topic),
  message: z
    .string()
    .trim()
    .min(contactLimits.minMessage, fullContactMessages.message)
    .max(contactLimits.message, fullContactMessages.message),
  consent: consentField(fullContactMessages.consent),
})

export const shortContactSchema = z.object({
  name: requiredText(contactLimits.name, shortContactMessages.name),
  email: emailField(shortContactMessages.email),
  message: requiredText(contactLimits.message, shortContactMessages.message),
  consent: consentField(shortContactMessages.consent),
})

export const contactSchemas = {
  full: fullContactSchema,
  short: shortContactSchema,
} as const

export type FullContactInput = z.input<typeof fullContactSchema>
export type FullContactValues = z.output<typeof fullContactSchema>
export type ShortContactInput = z.input<typeof shortContactSchema>
export type ShortContactValues = z.output<typeof shortContactSchema>

export const contactSubmissionSchema = z.object({
  variant: z.enum(contactVariants),
  values: z.record(z.string(), z.unknown()),
  website: z.string().max(500).default(''),
  elapsedMs: z.number().nonnegative(),
  turnstileToken: z.string().max(4096).optional(),
})

export type ContactSubmission = z.input<typeof contactSubmissionSchema>

export function collectFieldErrors(issues: z.core.$ZodIssue[]): ContactFieldErrors {
  const fieldErrors: ContactFieldErrors = {}
  for (const issue of issues) {
    const field = issue.path[0]
    if (typeof field === 'string') fieldErrors[field as ContactField] ??= issue.message
  }
  return fieldErrors
}
