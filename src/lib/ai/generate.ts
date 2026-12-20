import { completeJson } from './completeJson'
import { AiError } from './errors'
import { buildBlogDraftPrompt } from './prompts/blogDraft'
import { buildImprovePrompt } from './prompts/improveText'
import { buildPageTextPrompt } from './prompts/pageText'
import { buildSeoMetaPrompt } from './prompts/seoMeta'
import { buildSpecializationPrompt } from './prompts/specializationDescription'
import { buildTitlesPrompt } from './prompts/titles'
import {
  metaOutputSchema,
  metaSchema,
  specializationOutputSchema,
  specializationSchema,
  titlesOutputSchema,
  titlesSchema,
} from './schemas'

import type { BlogDraftInput } from './prompts/blogDraft'
import type { SeoMetaInput } from './prompts/seoMeta'
import type { SpecializationInput } from './prompts/specializationDescription'
import type { TitlesInput } from './prompts/titles'
import type { MetaProposals, SpecializationProposal, TitleProposals } from './schemas'
import type { AiAction, AiSession, AiTextListener } from './types'
import type { ImproveMode, PageTextMode } from '@/config/ai'

const secondMs = 1_000

export async function generateBlogDraft(
  { client, system, signal }: AiSession,
  input: BlogDraftInput,
  onText: AiTextListener,
): Promise<string> {
  const { text } = await client.run(
    {
      action: 'blog-draft',
      system,
      prompt: buildBlogDraftPrompt(input),
      effort: 'medium',
      maxTokens: 24_000,
      timeoutMs: 300 * secondMs,
      signal,
    },
    onText,
  )
  return text
}

export function generateTitles(
  { client, system, signal }: AiSession,
  input: TitlesInput,
): Promise<TitleProposals> {
  return completeJson(
    client,
    {
      action: 'titles',
      system,
      prompt: buildTitlesPrompt(input),
      effort: 'low',
      maxTokens: 8_000,
      timeoutMs: 90 * secondMs,
      outputSchema: titlesOutputSchema,
      signal,
    },
    titlesSchema,
  )
}

export function generateSeoMeta(
  { client, system, signal }: AiSession,
  input: SeoMetaInput,
): Promise<MetaProposals> {
  return completeJson(
    client,
    {
      action: 'seo-meta',
      system,
      prompt: buildSeoMetaPrompt(input),
      effort: 'low',
      maxTokens: 8_000,
      timeoutMs: 90 * secondMs,
      outputSchema: metaOutputSchema,
      signal,
    },
    metaSchema,
  )
}

async function transformText(
  { client, system, signal }: AiSession,
  action: AiAction,
  prompt: string,
): Promise<string> {
  const { text } = await client.run({
    action,
    system,
    prompt,
    effort: 'low',
    maxTokens: 12_000,
    timeoutMs: 120 * secondMs,
    signal,
  })
  const result = text.trim()
  if (!result) throw new AiError('invalid')
  return result
}

export function improveText(session: AiSession, mode: ImproveMode, text: string): Promise<string> {
  return transformText(session, 'improve', buildImprovePrompt(mode, text))
}

export function rewritePageText(
  session: AiSession,
  mode: PageTextMode,
  text: string,
): Promise<string> {
  return transformText(session, 'page-text', buildPageTextPrompt(mode, text))
}

export function generateSpecialization(
  { client, system, signal }: AiSession,
  input: SpecializationInput,
): Promise<SpecializationProposal> {
  return completeJson(
    client,
    {
      action: 'specialization',
      system,
      prompt: buildSpecializationPrompt(input),
      effort: 'medium',
      maxTokens: 16_000,
      timeoutMs: 180 * secondMs,
      outputSchema: specializationOutputSchema,
      signal,
    },
    specializationSchema,
  )
}
