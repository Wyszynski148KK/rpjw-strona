import { expect } from '@playwright/test'

import { adminUser, developerUser } from './setup/panelDatabase'

import type { Page } from '@playwright/test'

async function login(page: Page, user: { email: string; password: string }): Promise<string> {
  const response = await page.request.post('/api/users/login', { data: user })
  expect(response.status()).toBe(200)
  return ((await response.json()) as { token: string }).token
}

export const loginAsAdmin = (page: Page) => login(page, adminUser)

export const loginAsDeveloper = (page: Page) => login(page, developerUser)

export async function findDocs<T>(page: Page, path: string): Promise<T[]> {
  const token = await loginAsAdmin(page)
  const response = await page.request.get(`/api/${path}`, {
    headers: { Authorization: `JWT ${token}` },
  })
  expect(response.status()).toBe(200)
  return ((await response.json()) as { docs: T[] }).docs
}
