import { getMonthlyTokenLimit } from '@/lib/ai/settings'
import { getMonthlyTokens } from '@/lib/ai/usage'
import { formatNumber } from '@/lib/utils/formatNumber'

import styles from './AiUsageSummary.module.css'

import type { Payload } from 'payload'

export type AiUsageSummaryProps = {
  payload: Payload
}

export async function AiUsageSummary({ payload }: AiUsageSummaryProps) {
  const used = await getMonthlyTokens(payload)
  const limit = getMonthlyTokenLimit()
  const percent = Math.min(100, Math.round((used / limit) * 100))

  return (
    <section className={styles.summary} aria-label="Użycie AI w tym miesiącu">
      <p className={styles.total}>
        W tym miesiącu: <strong>{formatNumber(used)}</strong> z {formatNumber(limit)} tokenów (
        {percent}%)
      </p>
      <progress className={styles.progress} value={percent} max={100} aria-label="Użyty limit" />
      <p className={styles.hint}>
        Po wykorzystaniu limitu asystent wróci do działania 1. dnia kolejnego miesiąca.
      </p>
    </section>
  )
}
