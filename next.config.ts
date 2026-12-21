import path from 'path'
import { fileURLToPath } from 'url'

import bundleAnalyzer from '@next/bundle-analyzer'
import { withPayload } from '@payloadcms/next/withPayload'

import { buildSecurityHeaderRules, limitClientHintsToPanel } from './src/config/httpHeaders'

import type { NextConfig } from 'next'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const homePageAliases = ['/strona-glowna', '/index.html', '/index.php']

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
  openAnalyzer: false,
})

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  outputFileTracingIncludes: {
    '/api/[...slug]': ['./src/payload/seed/assets/old-blog/**/*'],
    '/**/opengraph-image*': [
      './src/components/seo/OgImage/fonts/*.woff',
      './public/brand/logo-kancelaria-radcy-prawnego-jasne.png',
    ],
    '/**': ['./node_modules/.pnpm/@img+sharp-*/node_modules/@img/*/lib/**/*'],
  },
  redirects: async () =>
    homePageAliases.map((source) => ({ source, destination: '/', statusCode: 301 as const })),
  headers: async () =>
    buildSecurityHeaderRules({
      isDevelopment: process.env.NODE_ENV === 'development',
      isHttps: process.env.NEXT_PUBLIC_SITE_URL?.startsWith('https://') ?? false,
    }),
  devIndicators: false,
  experimental: {
    globalNotFound: true,
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      {
        pathname: '/brand/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withBundleAnalyzer(
  limitClientHintsToPanel(withPayload(nextConfig, { devBundleServerPackages: false })),
)
