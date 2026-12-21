import path from 'node:path'

import { getPayload } from 'payload'

import config from '@payload-config'

import { homePageSlug } from '@/lib/seo/paths'
import { seedContext } from '@/payload/seed/shared'

const portraitFile =
  'odrzucenie-spadku-w-imieniu-dzieci-w-polskim-prawie-spadkowym-historia-doroslego-dziecka.jpg'

const payload = await getPayload({ config })

try {
  const portrait = await payload.create({
    collection: 'media',
    data: { alt: 'Portret testowy' },
    filePath: path.join(process.cwd(), 'src/payload/seed/assets/old-blog', portraitFile),
    overrideAccess: true,
    context: seedContext,
  })
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: homePageSlug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const [home] = docs
  if (!home) throw new Error('Brak strony głównej – uruchom pnpm seed')
  await payload.update({
    collection: 'pages',
    id: home.id,
    data: {
      layout: (home.layout ?? []).map((block) =>
        block.blockType === 'hero' ? { ...block, portrait: Number(portrait.id) } : block,
      ),
      _status: 'published',
    },
    overrideAccess: true,
    context: seedContext,
  })
  process.exit(0)
} catch (error) {
  payload.logger.error({ err: error, msg: 'Dane testowe ścieżek klienta – błąd' })
  process.exit(1)
}
