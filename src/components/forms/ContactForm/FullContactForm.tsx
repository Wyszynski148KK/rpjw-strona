'use client'

import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { contactFormAlert, contactLimits } from '@/lib/validation/contact'

import { ConsentCheckbox } from './ConsentCheckbox'
import styles from './ContactForm.module.css'
import { FormAlert } from './FormAlert'
import { HoneypotField } from './HoneypotField'
import { lazyResolver } from './lazyResolver'
import { MessageHint } from './MessageHint'
import { TurnstileWidget } from './TurnstileWidget'
import { useContactSubmission } from './useContactSubmission'

import type { SubmitContact } from './useContactSubmission'
import type { ContactField } from '@/lib/validation/contact'
import type { FullContactInput, FullContactValues } from '@/lib/validation/contactSchemas'

export type FullContactFormProps = {
  topics: string[]
  turnstileSiteKey: string | null
  submit: SubmitContact
}

const headingId = 'formularz-kontaktowy'

const loadResolver = () =>
  import('./contactResolvers').then(({ fullContactResolver }) => fullContactResolver)

const preloadResolver = () => void loadResolver().catch(() => undefined)

const resolver = lazyResolver<FullContactInput, FullContactValues>(loadResolver)

export function FullContactForm({ topics, turnstileSiteKey, submit }: FullContactFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FullContactInput, unknown, FullContactValues>({
    resolver,
    defaultValues: { name: '', phone: '', email: '', topic: '', message: '', consent: false },
    shouldFocusError: true,
  })
  const submission = useContactSubmission({
    variant: 'full',
    submit,
    onFieldErrors: (fieldErrors) =>
      Object.entries(fieldErrors).forEach(([field, message]) =>
        setError(field as ContactField, { message }, { shouldFocus: true }),
      ),
  })
  const hasFieldErrors = Object.keys(errors).length > 0

  return (
    <form
      className={styles.form}
      data-variant="full"
      onSubmit={handleSubmit((values) => submission.send(values))}
      onFocus={preloadResolver}
      noValidate
      aria-labelledby={headingId}
    >
      <h2 className="h3" id={headingId}>
        Napisz wiadomość
      </h2>
      {hasFieldErrors && <FormAlert>{contactFormAlert}</FormAlert>}
      <Field label="Imię i nazwisko" required error={errors.name?.message}>
        <Input autoComplete="name" maxLength={contactLimits.name} {...register('name')} />
      </Field>
      <div className={styles.pair}>
        <Field label="Telefon" error={errors.phone?.message}>
          <Input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="np. 600 100 200"
            maxLength={contactLimits.phone}
            {...register('phone')}
          />
        </Field>
        <Field label="E-mail" required error={errors.email?.message}>
          <Input
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={contactLimits.email}
            {...register('email')}
          />
        </Field>
      </div>
      <Field label="Temat sprawy" required error={errors.topic?.message}>
        <Select
          placeholder="Wybierz z listy…"
          options={topics.map((topic) => ({ value: topic, label: topic }))}
          {...register('topic')}
        />
      </Field>
      <Field label="Wiadomość" required error={errors.message?.message} hint={<MessageHint />}>
        <Textarea
          placeholder="Opisz krótko sytuację i czego potrzebujesz."
          maxLength={contactLimits.message}
          {...register('message')}
        />
      </Field>
      <HoneypotField inputRef={submission.honeypotRef} />
      <ConsentCheckbox variant="full" error={errors.consent?.message} {...register('consent')} />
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
        loading={isSubmitting || submission.redirecting}
        loadingLabel="Wysyłanie…"
      >
        Wyślij wiadomość
      </Button>
      <p className={styles.note}>
        {turnstileSiteKey && (
          <>
            <Icon name="shield" size={16} />
            Ochrona przed spamem: Cloudflare Turnstile (niewidoczna weryfikacja).{' '}
          </>
        )}
        * pola wymagane
      </p>
    </form>
  )
}
