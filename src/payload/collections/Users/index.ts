import { passwordResetEmail } from '@/lib/email/templates'
import { getAbsoluteUrl, getDisplayHost } from '@/lib/seo/paths'
import { isAdmin, isAdminField, isAdminOrSelf } from '@/payload/access'
import { inviteUserEndpoint } from '@/payload/endpoints/users/invite'

import { canManageApiKey } from './access/canManageApiKey'
import { recordLastLogin } from './hooks/recordLastLogin'

import type { CollectionConfig } from 'payload'

const fifteenMinutes = 15 * 60 * 1000

type ResetEmailArgs = { token?: string; user?: { name?: string | null } } | undefined

const resetEmail = (args: ResetEmailArgs) =>
  passwordResetEmail({
    name: args?.user?.name,
    resetUrl: getAbsoluteUrl(`/admin/reset/${args?.token ?? ''}`),
    siteHost: getDisplayHost(),
    validHours: 1,
  })

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Użytkownik',
    plural: 'Użytkownicy',
  },
  admin: {
    group: 'System',
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'lastLoginAt'],
    components: {
      views: { list: { Component: '/components/admin/users/UsersView#UsersView' } },
    },
    description: 'Osoby z dostępem do panelu. Administrator i Deweloper mają pełny dostęp.',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: fifteenMinutes,
    useAPIKey: true,
    forgotPassword: {
      generateEmailHTML: (args) => resetEmail(args).html,
      generateEmailSubject: (args) => resetEmail(args).subject,
    },
  },
  endpoints: [inviteUserEndpoint],
  access: {
    admin: ({ req: { user } }) => Boolean(user),
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
    unlock: isAdmin,
  },
  hooks: {
    afterLogin: [recordLastLogin],
  },
  fields: [
    {
      name: 'name',
      label: 'Imię i nazwisko',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      label: 'Rola',
      type: 'select',
      required: true,
      defaultValue: 'admin',
      saveToJWT: true,
      options: [
        { label: 'Administrator', value: 'admin' },
        { label: 'Deweloper', value: 'developer' },
      ],
      access: {
        create: isAdminField,
        update: isAdminField,
      },
      admin: {
        description:
          'Administrator i Deweloper (konto wsparcia technicznego) mają pełny dostęp do panelu.',
      },
    },
    {
      name: 'lastLoginAt',
      label: 'Ostatnie logowanie',
      type: 'date',
      access: {
        create: () => false,
        update: () => false,
      },
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Uzupełnia się samo po każdym zalogowaniu.',
        condition: (data) => Boolean(data?.id),
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy, HH:mm' },
      },
    },
    {
      name: 'enableAPIKey',
      label: 'Włącz klucz API',
      type: 'checkbox',
      access: {
        create: () => false,
        update: canManageApiKey,
      },
      admin: {
        description: 'Potrzebne tylko do skryptów technicznych (np. migracji bloga).',
      },
    },
    {
      name: 'apiKey',
      label: 'Klucz API',
      type: 'text',
      access: {
        create: () => false,
        read: () => false,
        update: canManageApiKey,
      },
      admin: {
        description: 'Potrzebne tylko do skryptów technicznych (np. migracji bloga).',
      },
    },
    {
      name: 'hasAPIKey',
      label: 'Klucz API aktywny',
      type: 'checkbox',
      virtual: true,
      admin: { hidden: true },
    },
  ],
}
