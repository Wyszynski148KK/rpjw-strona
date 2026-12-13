import { seed } from '@/payload/seed/seed'

import { getTestPayload } from './getTestPayload'

import type { User } from '@/types/payload-types'
import type { Payload } from 'payload'

let payload: Payload
let admin: User

beforeAll(async () => {
  payload = await getTestPayload()
  await seed(payload)
  const { docs } = await payload.find({
    collection: 'users',
    where: { email: { equals: 'admin@example.com' } },
  })
  admin = docs[0]
})

describe('niezalogowany użytkownik', () => {
  it('nie tworzy dokumentów', async () => {
    await expect(
      payload.create({
        collection: 'pages',
        overrideAccess: false,
        data: { title: 'Strona testowa', slug: 'strona-testowa', type: 'standard' },
      }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'categories',
        overrideAccess: false,
        data: { name: 'Nowa', slug: 'nowa' },
      }),
    ).rejects.toThrow()
  })

  it('nie edytuje dokumentów ani ustawień', async () => {
    const { docs } = await payload.find({ collection: 'specializations', limit: 1 })
    await expect(
      payload.update({
        collection: 'specializations',
        id: docs[0].id,
        overrideAccess: false,
        data: { name: 'Zmieniona nazwa' },
      }),
    ).rejects.toThrow()
    await expect(
      payload.updateGlobal({
        slug: 'site-settings',
        overrideAccess: false,
        data: { phone: '+48 000 000 000' },
      }),
    ).rejects.toThrow()
  })

  it('nie widzi szkiców', async () => {
    const drafts = await payload.find({
      collection: 'posts',
      where: { _status: { equals: 'draft' } },
      limit: 1,
    })
    expect(drafts.totalDocs).toBeGreaterThan(0)
    const visible = await payload.find({ collection: 'posts', overrideAccess: false, limit: 100 })
    expect(visible.docs.every((post) => post._status === 'published')).toBe(true)
    await expect(
      payload.findByID({ collection: 'posts', id: drafts.docs[0].id, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('widzi opublikowane strony i specjalizacje', async () => {
    const pages = await payload.find({ collection: 'pages', overrideAccess: false })
    const specializations = await payload.find({
      collection: 'specializations',
      overrideAccess: false,
    })
    expect(pages.totalDocs).toBeGreaterThan(0)
    expect(specializations.totalDocs).toBe(12)
  })

  it('nie czyta zapytań z formularza ani rezerwacji', async () => {
    await expect(payload.find({ collection: 'inquiries', overrideAccess: false })).rejects.toThrow()
    await expect(payload.find({ collection: 'bookings', overrideAccess: false })).rejects.toThrow()
  })
})

describe('niezalogowany użytkownik a konta', () => {
  it('nie zarządza użytkownikami', async () => {
    await expect(
      payload.create({
        collection: 'users',
        overrideAccess: false,
        data: {
          email: 'nowy@example.com',
          password: 'Haslo-nowego-1234',
          name: 'Nowy',
          role: 'admin',
        },
      }),
    ).rejects.toThrow()
    await expect(payload.find({ collection: 'users', overrideAccess: false })).rejects.toThrow()
    await expect(
      payload.findByID({ collection: 'users', id: admin.id, overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.update({
        collection: 'users',
        id: admin.id,
        overrideAccess: false,
        data: { name: 'X' },
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'users', id: admin.id, overrideAccess: false }),
    ).rejects.toThrow()
  })
})

describe('administrator', () => {
  it('zarządza użytkownikami', async () => {
    const created = await payload.create({
      collection: 'users',
      overrideAccess: false,
      user: admin,
      data: {
        email: 'deweloper@example.com',
        password: 'Haslo-dewelopera-1',
        name: 'Deweloper',
        role: 'developer',
      },
    })
    expect(created.role).toBe('developer')
  })
})

describe('deweloper', () => {
  it('ma pełny dostęp do treści i kont', async () => {
    const { docs } = await payload.find({
      collection: 'users',
      where: { email: { equals: 'deweloper@example.com' } },
    })
    const developer = docs[0]
    const category = await payload.create({
      collection: 'categories',
      overrideAccess: false,
      user: developer,
      data: { name: 'Prawo karne', slug: 'prawo-karne' },
    })
    expect(category.slug).toBe('prawo-karne')
    const users = await payload.find({
      collection: 'users',
      overrideAccess: false,
      user: developer,
    })
    expect(users.totalDocs).toBeGreaterThanOrEqual(2)
  })
})

describe('ostatnie logowanie', () => {
  it('nie da się ustawić ręcznie, ustawia je logowanie', async () => {
    const updated = await payload.update({
      collection: 'users',
      id: admin.id,
      overrideAccess: false,
      user: admin,
      data: { lastLoginAt: '2000-01-01T00:00:00.000Z', name: admin.name },
    })
    expect(updated.lastLoginAt).not.toBe('2000-01-01T00:00:00.000Z')
    await payload.login({
      collection: 'users',
      data: { email: 'admin@example.com', password: 'Haslo-testowe-12345' },
    })
    const afterLogin = await payload.findByID({ collection: 'users', id: admin.id })
    expect(afterLogin.lastLoginAt).toBeTruthy()
    expect(Date.now() - new Date(afterLogin.lastLoginAt ?? 0).getTime()).toBeLessThan(60_000)
  })
})

describe('klucz API', () => {
  it('można włączyć tylko na koncie dewelopera', async () => {
    const adminAttempt = await payload.update({
      collection: 'users',
      id: admin.id,
      overrideAccess: false,
      user: admin,
      data: { enableAPIKey: true, apiKey: 'klucz-administratora-1234' },
    })
    expect(adminAttempt.enableAPIKey).toBeFalsy()
    const { docs } = await payload.find({
      collection: 'users',
      where: { email: { equals: 'deweloper@example.com' } },
    })
    const developerUpdate = await payload.update({
      collection: 'users',
      id: docs[0].id,
      overrideAccess: false,
      user: admin,
      data: { enableAPIKey: true, apiKey: 'klucz-dewelopera-1234' },
    })
    expect(developerUpdate.enableAPIKey).toBe(true)
  })
})
