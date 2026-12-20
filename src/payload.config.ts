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
      titleSuffix: ' – panel rpjw.pl',
    },
    dateFormat: 'dd.MM.yyyy, HH:mm',
    components: {
      providers: ['/components/admin/ai/AiAvailability#AiAvailabilityProvider'],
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
