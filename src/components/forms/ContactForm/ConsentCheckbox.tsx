'use client'

import Link from 'next/link'

import { Checkbox } from '@/components/ui/Checkbox'
import { privacyPolicyPath } from '@/lib/seo/paths'

import styles from './ContactForm.module.css'

import type { CheckboxProps } from '@/components/ui/Checkbox'
import type { ContactVariant } from '@/lib/validation/contact'

export type ConsentCheckboxProps = Omit<CheckboxProps, 'label'> & {
  variant: ContactVariant
}

function ConsentLabel({ variant }: { variant: ContactVariant }) {
  if (variant === 'full') {
    return (
      <>
        Wyrażam zgodę na przetwarzanie moich danych osobowych w celu udzielenia odpowiedzi na
        wiadomość, zgodnie z{' '}
        <Link href={privacyPolicyPath} className={styles.link}>
          polityką prywatności
        </Link>
        . *
      </>
    )
  }
  return (
    <>
      Wyrażam zgodę na przetwarzanie moich danych w celu odpowiedzi na wiadomość.{' '}
      <Link href={privacyPolicyPath} className={styles.link}>
        Polityka prywatności
      </Link>
      .
    </>
  )
}

export function ConsentCheckbox({ variant, className, ...rest }: ConsentCheckboxProps) {
  return (
    <Checkbox
      className={className ?? styles.consent}
      label={<ConsentLabel variant={variant} />}
      {...rest}
    />
  )
}
