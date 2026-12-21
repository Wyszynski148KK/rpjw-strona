'use client'

import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { contactLimits } from '@/lib/validation/contact'

import { ConsentCheckbox } from './ConsentCheckbox'
import styles from './ContactForm.module.css'
import { FormAlert } from './FormAlert'
import { HoneypotField } from './HoneypotField'
import { lazyResolver } from './lazyResolver'
import { MessageHint } from './MessageHint'
import { TurnstileWidget } from './TurnstileWidget'
import { useContactSubmission } from './useContactSubmission'

import type { SubmitContact } from './useContactSubmission'
import type { ShortContactInput, ShortContactValues } from '@/lib/validation/contactSchemas'

export type ShortContactFormProps = {
  turnstileSiteKey: string | null
  submit: SubmitContact
}

type ShortField = keyof ShortContactInput

const headingId = 'formularz-kontaktowy'

const loadResolver = () =>
  import('./contactResolvers').then(({ shortContactResolver }) => shortContactResolver)

const preloadResolver = () => void loadResolver().catch(() => undefined)

const resolver = lazyResolver<ShortContactInput, ShortContactValues>(loadResolver)

export function ShortContactForm({ turnstileSiteKey, submit }: ShortContactFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShortContactInput, unknown, ShortContactValues>({
    resolver,
    defaultValues: { name: '', email: '', message: '', consent: false },
    shouldFocusError: true,
  })
  const submission = useContactSubmission({
    variant: 'short',
    submit,
    onFieldErrors: (fieldErrors) =>
      Object.entries(fieldErrors).forEach(([field, message]) =>
        setError(field as ShortField, { message }, { shouldFocus: true }),
      ),
  })

  return (
    <form
      className={styles.form}
      data-variant="short"
      onSubmit={handleSubmit((values) => submission.send(values))}
      onFocus={preloadResolver}
      noValidate
      aria-labelledby={headingId}
    >
      <h3 className={`h3 ${styles.shortTitle}`} id={headingId}>
        Napisz wiadomość
      </h3>
      <Field label="Imię i nazwisko" error={errors.name?.message}>
        <Input autoComplete="name" maxLength={contactLimits.name} {...register('name')} />
      </Field>
      <Field label="E-mail" error={errors.email?.message}>
        <Input
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={contactLimits.email}
          {...register('email')}
        />
      </Field>
      <Field label="Krótko o sprawie" error={errors.message?.message} hint={<MessageHint />}>
        <Textarea maxLength={contactLimits.message} {...register('message')} />
      </Field>
      <HoneypotField inputRef={submission.honeypotRef} />
      <ConsentCheckbox variant="short" error={errors.consent?.message} {...register('consent')} />
      {submission.failureMessage && <FormAlert>{submission.failureMessage}</FormAlert>}
      {turnstileSiteKey && (
        <TurnstileWidget
          siteKey={turnstileSiteKey}
          onToken={submission.onToken}
          resetSignal={submission.resetSignal}
        />
      )}
      <Button
        type="submit"
        block
        loading={isSubmitting || submission.redirecting}
        loadingLabel="Wysyłanie…"
      >
        Wyślij wiadomość
      </Button>
    </form>
  )
}
