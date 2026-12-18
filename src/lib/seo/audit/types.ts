export type AuditImage = { src: string; hasAlt: boolean }

export type AuditedPage = {
  path: string
  status: number
  location: string | null
  title: string
  description: string
  canonical: string | null
  h1Count: number
  noindexSignals: string[]
  jsonLd: string[]
  images: AuditImage[]
  openGraphImage: string | null
  links: string[]
}

export type AuditIssue = { path: string; message: string }

export type AuditInput = {
  siteUrl: string
  sitemapPaths: string[]
  pages: Map<string, AuditedPage>
}
