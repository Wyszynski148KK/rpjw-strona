'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { useAiAvailability } from '@/components/admin/ai/AiAvailabilityContext'
import { AiVerificationNotice } from '@/components/admin/ai/AiFeedback'
import { cx } from '@/lib/utils/cx'

import styles from './AiBlogAssistant.module.css'
import { DraftPanel } from './DraftPanel'
import { ImprovePanel } from './ImprovePanel'
import { MetaPanel } from './MetaPanel'
import { TitlesPanel } from './TitlesPanel'

import type { KeyboardEvent, ReactNode } from 'react'

const tabs = [
  { id: 'draft', label: 'Szkic' },
  { id: 'titles', label: 'Tytuły' },
  { id: 'meta', label: 'Opis dla Google' },
  { id: 'improve', label: 'Popraw tekst' },
] as const

type TabId = (typeof tabs)[number]['id']

const arrowSteps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }

function AssistantPanel() {
  const id = useId()
  const [active, setActive] = useState<TabId>('draft')
  const [topic, setTopic] = useState('')
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('ai') !== '1') return
    sectionRef.current?.scrollIntoView({ block: 'center' })
    sectionRef.current?.querySelector('input')?.focus({ preventScroll: true })
  }, [])

  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = arrowSteps[event.key]
    if (!step) return
    event.preventDefault()
    const index = tabs.findIndex((tab) => tab.id === active)
    const next = tabs[(index + step + tabs.length) % tabs.length]
    setActive(next.id)
    document.getElementById(`${id}-tab-${next.id}`)?.focus()
  }

  const panels: Record<TabId, ReactNode> = {
    draft: <DraftPanel topic={topic} onTopicChange={setTopic} />,
    titles: <TitlesPanel topic={topic} />,
    meta: <MetaPanel />,
    improve: <ImprovePanel />,
  }

  return (
    <section ref={sectionRef} className={styles.assistant} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.title}>
        <span aria-hidden="true">✦</span> Asystent AI
      </h2>
      <div className={styles.tabs} role="tablist" aria-labelledby={`${id}-title`}>
        {tabs.map(({ id: tabId, label }) => (
          <button
            key={tabId}
            id={`${id}-tab-${tabId}`}
            type="button"
            role="tab"
            className={cx(styles.tab, tabId === active && styles.activeTab)}
            aria-selected={tabId === active}
            aria-controls={`${id}-panel-${tabId}`}
            tabIndex={tabId === active ? 0 : -1}
            onClick={() => setActive(tabId)}
            onKeyDown={moveFocus}
          >
            {label}
          </button>
        ))}
      </div>
      {tabs.map(({ id: tabId }) => (
        <div
          key={tabId}
          id={`${id}-panel-${tabId}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${tabId}`}
          className={styles.panel}
          hidden={tabId !== active}
        >
          {panels[tabId]}
        </div>
      ))}
      <AiVerificationNotice />
    </section>
  )
}

export function AiBlogAssistant() {
  return useAiAvailability() ? <AssistantPanel /> : null
}
