import { useFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import type { SiteSampleSummary, StyleSamplesResponse } from '@/lib/ai/samples/summary'

export const exclusionFields = {
  pages: 'excludedPages',
  specializations: 'excludedSpecializations',
} as const

type SamplesState = {
  data: StyleSamplesResponse | null
  failed: boolean
}

let pendingRequest: Promise<StyleSamplesResponse> | null = null

async function requestSamples(): Promise<StyleSamplesResponse> {
  const response = await fetch('/api/ai/style-samples', { credentials: 'include' })
  if (!response.ok) throw new Error(`Nie udało się pobrać próbek (${response.status})`)
  return (await response.json()) as StyleSamplesResponse
}

function loadSamples(): Promise<StyleSamplesResponse> {
  pendingRequest ??= requestSamples().finally(() => {
    pendingRequest = null
  })
  return pendingRequest
}

export function toIds(value: unknown): number[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) =>
      typeof item === 'object' && item !== null ? (item as { id: unknown }).id : item,
    )
    .map(Number)
    .filter(Number.isInteger)
}

export function useSiteSamples() {
  const [{ data, failed }, setState] = useState<SamplesState>({ data: null, failed: false })
  const excludedPages = useFormFields(([fields]) => fields.excludedPages?.value)
  const excludedSpecializations = useFormFields(([fields]) => fields.excludedSpecializations?.value)

  useEffect(() => {
    let isActive = true
    loadSamples().then(
      (response) => isActive && setState({ data: response, failed: false }),
      () => isActive && setState({ data: null, failed: true }),
    )
    return () => {
      isActive = false
    }
  }, [])

  const excluded = {
    pages: toIds(excludedPages),
    specializations: toIds(excludedSpecializations),
  }

  const isExcluded = ({ collection, id }: SiteSampleSummary) => excluded[collection].includes(id)

  return {
    samples: data?.samples ?? [],
    limit: data?.limit ?? null,
    isLoading: !data && !failed,
    failed,
    excluded,
    isExcluded,
  }
}
