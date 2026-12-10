'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { privacyPolicyPath } from '@/lib/seo/paths'
import { quickContactLimits, quickContactSchema } from '@/lib/validation/quickContactSchema'

import styles from './QuickContactForm.module.css'
import { QuickContactSuccess } from './QuickContactSuccess'
import { submitQuickContact } from './submitQuickContact'

import type { QuickContactField } from './submitQuickContact'
import type { QuickContactInput, QuickContactValues } from '@/lib/validation/quickContactSchema'

export const quickContactErrorMessage = '[DO UZUPEŁNIENIA]'

export type QuickContactFormProps = {
  submit?: typeof submitQuickContact
}

export function QuickContactForm({ submit = submitQuickContact }: QuickContactFormProps) {
  const [sent, setSent] = useState(false)
  const [failed, setFailed] = useState(false)
  const successRef = useRef<HTMLHeadingElement>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<QuickContactInput, unknown, QuickContactValues>({
    resolver: zodResolver(quickContactSchema),
    defaultValues: { name: '', email: '', message: '', consent: false, website: '' },
    shouldFocusError: true,
  })

  useEffect(() => {
    if (sent) successRef.current?.focus()
  }, [sent])

  const onSubmit = handleSubmit(async (values) => {
    setFailed(false)
    const result = await submit(values)
    if (result.status === 'success') return setSent(true)
    if (result.status === 'invalid') {
      Object.entries(result.fieldErrors).forEach(([field, message]) =>
        setError(field as QuickContactField, { message }),
      )
      return
    }
    setFailed(true)
  })

  if (sent) return <QuickContactSuccess headingRef={successRef} />

  return (
    <form
      className={styles.form}
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="formularz-kontaktowy"
    >
      <h3 className={`h3 ${styles.title}`} id="formularz-kontaktowy">
        Napisz wiadomość
      </h3>
      <Field label="Imię i nazwisko" error={errors.name?.message}>
        <Input autoComplete="name" maxLength={quickContactLimits.name} {...register('name')} />
      </Field>
      <Field label="E-mail" error={errors.email?.message}>
        <Input
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={quickContactLimits.email}
          {...register('email')}
        />
      </Field>
      <Field label="Krótko o sprawie" error={errors.message?.message}>
        <Textarea maxLength={quickContactLimits.message} {...register('message')} />
      </Field>
      <div className={styles.honeypot} aria-hidden="true">
        <label>
          Strona internetowa
          <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </label>
      </div>
      <Checkbox
        className={styles.consent}
        error={errors.consent?.message}
        label={
          <>
            Wyrażam zgodę na przetwarzanie moich danych w celu odpowiedzi na wiadomość.{' '}
            <Link href={privacyPolicyPath} className={styles.link}>
              Polityka prywatności
            </Link>
            .
          </>
        }
        {...register('consent')}
      />
      {failed && (
        <p className={styles.alert} role="alert">
          {quickContactErrorMessage}
        </p>
      )}
      <Button type="submit" block loading={isSubmitting} loadingLabel="Wysyłanie…">
        Wyślij wiadomość
      </Button>
    </form>
  )
}
