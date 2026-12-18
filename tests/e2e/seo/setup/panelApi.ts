import { expect, request as playwrightRequest } from '@playwright/test'

import { getSeoBaseUrl, panelUser } from './seoDatabase'
import { paragraph, richText } from '../../../../src/payload/seed/lexical'

import type { APIRequestContext } from '@playwright/test'

type PostInput = {
  title: string
  slug: string
  content: string
  _status: 'draft' | 'published'
  needsReview?: boolean
  meta?: { noindex?: boolean }
}

type AiVisibilityInput = {
  allowSearchBots?: boolean
  allowTrainingBots?: boolean
  llmsTxtEnabled?: boolean
}

async function firstId(panel: APIRequestContext, collection: string): Promise<number> {
  const response = await panel.get(`/api/${collection}?limit=1&depth=0&sort=id`)
  const { docs } = (await response.json()) as { docs: { id: number }[] }
  return docs[0].id
}

export async function loginToPanel(): Promise<APIRequestContext> {
  const baseURL = getSeoBaseUrl()
  const anonymous = await playwrightRequest.newContext({ baseURL })
  const response = await anonymous.post('/api/users/login', { data: panelUser })
  expect(response.status()).toBe(200)
  const { token } = (await response.json()) as { token: string }
  await anonymous.dispose()
  return playwrightRequest.newContext({
    baseURL,
    extraHTTPHeaders: { Authorization: `JWT ${token}` },
  })
}

export async function createPost(
  panel: APIRequestContext,
  { content, ...post }: PostInput,
): Promise<number> {
  const response = await panel.post('/api/posts', {
    data: {
      ...post,
      excerpt: `Zajawka wpisu „${post.title}” przygotowanego do testów automatycznych sitemapy i plików dla wyszukiwarek.`,
      content: richText(paragraph(content)),
      category: await firstId(panel, 'categories'),
      relatedSpecializations: [await firstId(panel, 'specializations')],
    },
  })
  expect(response.status(), await response.text()).toBe(201)
  return ((await response.json()) as { doc: { id: number } }).doc.id
}

export async function updatePost(
  panel: APIRequestContext,
  id: number,
  data: Partial<Omit<PostInput, 'content'>>,
) {
  const response = await panel.patch(`/api/posts/${id}`, { data })
  expect(response.status(), await response.text()).toBe(200)
}

export async function deletePost(panel: APIRequestContext, id: number) {
  expect((await panel.delete(`/api/posts/${id}`)).status()).toBe(200)
}

export async function setAiVisibility(panel: APIRequestContext, aiVisibility: AiVisibilityInput) {
  const response = await panel.post('/api/globals/site-settings', { data: { aiVisibility } })
  expect(response.status(), await response.text()).toBe(200)
}
