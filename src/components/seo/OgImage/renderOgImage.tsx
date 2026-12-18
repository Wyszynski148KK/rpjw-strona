import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

import { getDisplayHost } from '@/lib/seo/paths'

import { OgImage } from './OgImage'

import type { OgImageProps } from './OgImage'

export const ogImageSize = { width: 1200, height: 630 }

const fontsDir = path.join(process.cwd(), 'src', 'components', 'seo', 'OgImage', 'fonts')

const logoFile = path.join(
  process.cwd(),
  'public',
  'brand',
  'logo-kancelaria-radcy-prawnego-jasne.png',
)

const fontFiles = [
  { name: 'Jost', file: 'jost-latin-600-normal.woff', weight: 600 },
  { name: 'Jost Ext', file: 'jost-latin-ext-600-normal.woff', weight: 600 },
  { name: 'Manrope', file: 'manrope-latin-500-normal.woff', weight: 500 },
  { name: 'Manrope Ext', file: 'manrope-latin-ext-500-normal.woff', weight: 500 },
] as const

async function loadAssets() {
  const [logo, fonts] = await Promise.all([
    readFile(logoFile),
    Promise.all(
      fontFiles.map(async ({ name, file, weight }) => ({
        name,
        weight,
        style: 'normal' as const,
        data: await readFile(path.join(fontsDir, file)),
      })),
    ),
  ])
  return { logoSrc: `data:image/png;base64,${logo.toString('base64')}`, fonts }
}

export async function renderOgImage(
  content: Pick<OgImageProps, 'title' | 'eyebrow'>,
): Promise<ImageResponse> {
  const { logoSrc, fonts } = await loadAssets()
  return new ImageResponse(<OgImage {...content} host={getDisplayHost()} logoSrc={logoSrc} />, {
    ...ogImageSize,
    fonts,
    headers: { 'Cache-Control': 'public, max-age=86400' },
  })
}
