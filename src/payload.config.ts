import path from 'path'
import { fileURLToPath } from 'url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { pl } from '@payloadcms/translations/languages/pl'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { buildEmailAdapter } from './lib/email/emailAdapter'
import { collections } from './payload/collections'
import { mediaMaxFileSize } from './payload/collections/Media'
import { Users } from './payload/collections/Users'
import { aiEndpoints } from './payload/endpoints/ai'
import { generateSeoEndpoint } from './payload/endpoints/generateSeo'
import { healthEndpoint } from './payload/endpoints/health'
import { redirectsMapEndpoint } from './payload/endpoints/redirectsMap'
import { revalidateEndpoint } from './payload/endpoints/revalidate'
import { seedEndpoint } from './payload/endpoints/seed'
import { calcomWebhookEndpoint } from './payload/endpoints/webhooks/calcom'
import { globals } from './payload/globals'
import { panelTranslations } from './payload/i18n/pl'
import { tasks } from './payload/jobs'
import { migrations } from './payload/migrations'
import { plugins } from './payload/plugins'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const isProduction = process.env.NEXT_PUBLIC_SITE_ENV === 'production'
const isTest = process.env.NODE_ENV === 'test'

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' | Panel – Kancelaria Jerzy Wyszyński',
      icons: [
        { rel: 'icon', type: 'image/svg+xml', url: '/icon.svg' },
        { rel: 'apple-touch-icon', sizes: '180x180', url: '/apple-icon.png' },
      ],
    },
    theme: 'dark',
    avatar: 'default',
    dateFormat: 'dd.MM.yyyy, HH:mm',
    components: {
      Nav: '/components/admin/navigation/AdminNav#AdminNav',
      actions: ['/components/admin/navigation/HeaderBackButton#HeaderBackButton'],
      graphics: {
        Icon: '/components/admin/branding/AdminIconMark#AdminIconMark',
        Logo: '/components/admin/branding/AdminLogo#AdminLogo',
      },
      providers: ['/components/admin/ai/AiAvailability#AiAvailabilityProvider'],
      views: {
        account: { Component: '/components/admin/account/AccountView#AccountView' },
        dashboard: { Component: '/components/admin/dashboard/Dashboard#Dashboard' },
        login: { Component: '/components/admin/auth/LoginView#LoginView' },
        forgot: { Component: '/components/admin/auth/ForgotPasswordView#ForgotPasswordView' },
      },
    },
  },
  collections,
  globals,
  plugins,
  endpoints: [
    healthEndpoint,
    seedEndpoint,
    revalidateEndpoint,
    generateSeoEndpoint,
    redirectsMapEndpoint,
    calcomWebhookEndpoint,
    ...aiEndpoints,
  ],
  editor: lexicalEditor(),
  i18n: {
    supportedLanguages: { pl },
    fallbackLanguage: 'pl',
    translations: panelTranslations,
  },
  upload: {
    limits: {
      fileSize: mediaMaxFileSize,
    },
  },
  email: buildEmailAdapter(),
  jobs: {
    tasks,
    autoRun: [{ cron: '* * * * *', queue: 'default', limit: 10 }],
    shouldAutoRun: () => !isTest,
  },
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || '',
  typescript: {
    outputFile: path.resolve(dirname, 'types/payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    push: !isProduction,
    migrationDir: path.resolve(dirname, 'payload/migrations'),
    prodMigrations: migrations,
  }),
  sharp,
})
