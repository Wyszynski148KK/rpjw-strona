'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { Toggle } from '@/components/ui/Toggle'

import { ShowcaseLabel } from './ShowcaseGroup'
import styles from './UiShowcase.module.css'

const topicOptions = [
  { value: 'umowy', label: 'Umowy' },
  { value: 'spadki', label: 'Spadki' },
  { value: 'inna', label: 'Inna sprawa' },
]

export function FormsDemo() {
  const [showErrors, setShowErrors] = useState(true)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(true)

  return (
    <div className={styles.stack}>
      <div className={styles.row}>
        <Toggle checked={showErrors} onChange={setShowErrors} label="Pokaż stany błędów" showLabel />
      </div>
      <div className={styles.formGrid}>
        <Field label="Imię i nazwisko" required error={showErrors ? 'Podaj imię i nazwisko.' : undefined}>
          <Input name="name" autoComplete="name" />
        </Field>
        <Field label="Telefon" hint="Opcjonalnie" error={showErrors ? 'Numer powinien mieć 9 cyfr.' : undefined}>
          <Input name="tel" type="tel" inputMode="tel" placeholder="np. 600 100 200" />
        </Field>
        <Field label="E-mail" required>
          <Input name="mail" type="email" autoComplete="email" />
        </Field>
        <Field label="Temat sprawy" required error={showErrors ? 'Wybierz temat sprawy.' : undefined}>
          <Select name="topic" placeholder="Wybierz z listy…" options={topicOptions} defaultValue="" />
        </Field>
      </div>
      <Field
        label="Wiadomość"
        required
        error={showErrors ? 'Wiadomość powinna mieć co najmniej 20 znaków.' : undefined}
      >
        <Textarea name="msg" placeholder="Opisz krótko sytuację i czego potrzebujesz." />
      </Field>
      <Checkbox
        name="rodo"
        label="Wyrażam zgodę na przetwarzanie moich danych osobowych w celu udzielenia odpowiedzi na wiadomość."
        error={showErrors ? 'Zgoda jest wymagana, abym mógł odpowiedzieć.' : undefined}
      />
      <Checkbox name="info" label="Pole bez błędu" defaultChecked />
      <ShowcaseLabel>Toggle</ShowcaseLabel>
      <Toggle checked disabled onChange={() => undefined} label="Niezbędne" description="Zawsze aktywne." showLabel />
      <Toggle checked={analytics} onChange={setAnalytics} label="Analityczne" showLabel />
      <Toggle checked={marketing} onChange={setMarketing} label="Marketingowe" />
      <div className={styles.row}>
        <Button type="button">Wyślij wiadomość</Button>
      </div>
    </div>
  )
}
