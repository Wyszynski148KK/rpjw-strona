import { Link } from '@payloadcms/ui'

export type FilterLink = { label: string; href: string; isCurrent: boolean }

export type FilterLinksProps = { label: string; links: FilterLink[] }

export function FilterLinks({ label, links }: FilterLinksProps) {
  return (
    <nav className="seg" aria-label={label}>
      {links.map(({ label: text, href, isCurrent }) => (
        <Link key={text} href={href} prefetch={false} aria-current={isCurrent ? 'true' : undefined}>
          {text}
        </Link>
      ))}
    </nav>
  )
}
