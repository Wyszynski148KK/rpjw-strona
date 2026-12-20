import { AiError } from './errors'

import type { AiClient, AiRequest } from './types'
import type { z } from 'zod'

const maxAttempts = 3

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function withCorrection(prompt: string, answer: string, issues: string[]): string {
  return [
    prompt,
    'Twoja poprzednia odpowiedź nie spełniła wymagań:',
    ...issues.map((issue) => `- ${issue}`),
    `<poprzednia_odpowiedz>\n${answer}\n</poprzednia_odpowiedz>`,
    'Przygotuj odpowiedź od nowa, zachowując wszystkie limity. Przed odpowiedzią policz znaki.',
  ].join('\n\n')
}

export async function completeJson<Output>(
  client: AiClient,
  request: AiRequest & { outputSchema: z.ZodType },
  schema: z.ZodType<Output>,
): Promise<Output> {
  let prompt = request.prompt
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const { text } = await client.run({ ...request, prompt })
    const parsed = schema.safeParse(parseJson(text))
    if (parsed.success) return parsed.data
    const issues = [...new Set(parsed.error.issues.map(({ message }) => message))]
    prompt = withCorrection(request.prompt, text, issues)
  }
  throw new AiError('invalid')
}
