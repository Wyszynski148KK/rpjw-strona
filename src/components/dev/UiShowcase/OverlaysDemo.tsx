'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Toggle } from '@/components/ui/Toggle'

import styles from './UiShowcase.module.css'

export function OverlaysDemo() {
  const [open, setOpen] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className={styles.row}>
      <Button variant="line" onClick={() => setOpen(true)}>
        Ustawienia cookies
      </Button>
      <Modal
        open={open}
        onClose={close}
        title="Ustawienia cookies"
        footer={
          <>
            <Button size="sm" variant="line" onClick={close}>
              Odrzuć wszystkie
            </Button>
            <Button size="sm" onClick={close}>
              Zapisz wybór
            </Button>
          </>
        }
      >
        <p className="muted">Wybierz, na które kategorie się zgadzasz.</p>
        <Toggle checked={analytics} onChange={setAnalytics} label="Analityczne" showLabel />
      </Modal>
    </div>
  )
}
