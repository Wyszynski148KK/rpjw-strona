import { isIndexNowEnabled, submitToIndexNow } from '@/lib/seo/indexNow'

import type { TaskConfig } from 'payload'

export const pingIndexNowSlug = 'pingIndexNow'

type PingIndexNowIO = {
  input: { urls: string[] }
  output: { submitted: number }
}

export const pingIndexNowTask: TaskConfig<PingIndexNowIO> = {
  slug: pingIndexNowSlug,
  label: 'Powiadomienie wyszukiwarek o zmianie (IndexNow)',
  retries: { attempts: 4, backoff: { type: 'exponential', delay: 60_000 } },
  inputSchema: [{ name: 'urls', type: 'text', hasMany: true, required: true }],
  outputSchema: [{ name: 'submitted', type: 'number', required: true }],
  handler: async ({ input, req }) => {
    if (!isIndexNowEnabled()) return { output: { submitted: 0 } }
    const submitted = await submitToIndexNow(input.urls)
    req.payload.logger.info(`IndexNow: zgłoszono adresy (${submitted}): ${input.urls.join(', ')}`)
    return { output: { submitted } }
  },
}
