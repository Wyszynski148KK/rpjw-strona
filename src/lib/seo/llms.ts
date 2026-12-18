import { lawyerName } from '@/config/lawyer'
import { formatPostDate } from '@/lib/blog/formatPostDate'
import { placeholderMarker, withoutPlaceholder } from '@/lib/utils/placeholder'
import { truncateAtWord } from '@/lib/utils/truncate'

import {
  bulletList,
  joinBlocks,
  joinInline,
  lexicalToMarkdown,
  pageToMarkdown,
  section,
  specializationToMarkdown,
} from './markdown'
import {
  blogPath,
  bookingPagePath,
  getAbsoluteUrl,
  getDocumentPath,
  homePageSlug,
  llmsFullTxtPath,
  siteMapPath,
  sitemapXmlPath,
  specializationsListPath,
} from './paths'

import type { MarkdownPart } from './markdown/parts'
import type { RoutableCollection } from './paths'
import type { RichTextValue } from '@/lib/utils/readingStats'
import type { Page, Post, Specialization } from '@/types/payload-types'
import type { SiteContext } from '@/types/site'

export const llmsPostsLimit = 20

const descriptionLimit = 220

const postHeadingShift = 2

const fullPageOrder = [homePageSlug, 'oferta', 'o-mnie']

export const llmsLegalNote =
  'Treści mają charakter informacyjny i nie są poradą prawną. Stan prawny na dzień publikacji.'

export type LlmsContent = {
  specializations: Specialization[]
  pages: Page[]
  posts: Post[]
}

export type LlmsInput = LlmsContent & { site: SiteContext; siteDescription?: string | null }

function docUrl(collection: RoutableCollection, slug: string): string {
  return getAbsoluteUrl(getDocumentPath(collection, slug))
}

function link(title: string, url: string, description?: string | null): string {
  const text = withoutPlaceholder(description)
  return `[${title}](${url})${text ? `: ${truncateAtWord(text, descriptionLimit)}` : ''}`
}

function pageLink({ slug, title, meta }: Page): string {
  return link(title, docUrl('pages', slug), meta?.description)
}

function summary({ site, siteDescription, specializations }: LlmsInput): string {
  const { officeName, city } = site.contact
  const areas = specializations.map(({ name }) => name).join(', ')
  return `> ${joinInline(
    [
      `${officeName} (${city}) – kancelaria, którą prowadzi radca prawny ${lawyerName}.`,
      siteDescription,
      areas && `Zakres pomocy: ${areas}.`,
      'Konsultacje odbywają się online i stacjonarnie w kancelarii, dla klientów z całej Polski.',
    ],
    ' ',
  )}`
}

function contactDetails({ contact }: SiteContext): string | null {
  return section('Kontakt', 2, [
    bulletList([
      `Nazwa: ${contact.officeName}`,
      `Adres: ${contact.street}, ${contact.postalCode} ${contact.city}`,
      `Telefon: ${contact.phone}`,
      `E-mail: ${contact.email}`,
      contact.secretariatHours,
      contact.meetingHours,
      contact.registryNumber && `Nr wpisu na listę radców prawnych: ${contact.registryNumber}`,
      link('Rezerwacja konsultacji', getAbsoluteUrl(bookingPagePath)),
    ]),
  ])
}

function toDocument(parts: MarkdownPart[]): string {
  const lines = joinBlocks(parts)
    .split('\n')
    .filter((line) => !line.includes(placeholderMarker))
  return `${lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()}\n`
}

export function buildLlmsTxt(input: LlmsInput): string {
  const { site, specializations, pages, posts } = input
  const offerPages = pages.filter(({ type, slug }) => type === 'standard' && slug !== homePageSlug)
  const legalPages = pages.filter(({ type }) => type === 'legal')
  return toDocument([
    `# ${site.contact.officeName}`,
    summary(input),
    llmsLegalNote,
    contactDetails(site),
    section('Specjalizacje', 2, [
      bulletList(
        specializations.map(({ slug, name, shortDescription }) =>
          link(name, docUrl('specializations', slug), shortDescription),
        ),
      ),
    ]),
    section('Oferta i współpraca', 2, [bulletList(offerPages.map(pageLink))]),
    section('Blog', 2, [
      bulletList(
        posts
          .slice(0, llmsPostsLimit)
          .map(({ slug, title, excerpt }) => link(title, docUrl('posts', slug), excerpt)),
      ),
    ]),
    section('Dokumenty', 2, [bulletList(legalPages.map(pageLink))]),
    section('Optional', 2, [
      bulletList([
        link('Pełna treść strony w Markdown', getAbsoluteUrl(llmsFullTxtPath)),
        link('Wszystkie specjalizacje', getAbsoluteUrl(specializationsListPath)),
        link('Wszystkie wpisy na blogu', getAbsoluteUrl(blogPath)),
        link('Mapa strony', getAbsoluteUrl(siteMapPath)),
        link('sitemap.xml', getAbsoluteUrl(sitemapXmlPath)),
      ]),
    ]),
  ])
}

function fullEntry(title: string, url: string, parts: MarkdownPart[]): string | null {
  const body = joinBlocks(parts)
  return body ? section(title, 3, [`Adres: ${url}`, body]) : null
}

function postEntry(post: Post): string | null {
  const published = formatPostDate(post.publishedAt)
  const updated = formatPostDate(post.contentUpdatedAt)
  return fullEntry(post.title, docUrl('posts', post.slug), [
    joinInline(
      [
        published && `Opublikowano: ${published}`,
        updated && updated !== published && `Aktualizacja: ${updated}`,
      ],
      ', ',
    ),
    lexicalToMarkdown(post.content as RichTextValue | null, { headingShift: postHeadingShift }),
  ])
}

export function buildLlmsFullTxt(input: LlmsInput): string {
  const { site, specializations, pages, posts } = input
  const fullPages = fullPageOrder.flatMap((slug) => pages.filter((page) => page.slug === slug))
  return toDocument([
    `# ${site.contact.officeName} – pełna treść strony`,
    summary(input),
    llmsLegalNote,
    contactDetails(site),
    section(
      'Kancelaria',
      2,
      fullPages.map((page) =>
        fullEntry(page.title, docUrl('pages', page.slug), [pageToMarkdown(page, site.tokens)]),
      ),
    ),
    section(
      'Specjalizacje',
      2,
      specializations.map((item) =>
        fullEntry(item.name, docUrl('specializations', item.slug), [
          specializationToMarkdown(item),
        ]),
      ),
    ),
    section('Blog', 2, posts.map(postEntry)),
  ])
}
