export type ShareLink = {
  label: string
  ariaLabel: string
  href: string
  external: boolean
}

export function buildShareLinks(url: string, title: string): ShareLink[] {
  const encodedUrl = encodeURIComponent(url)
  return [
    {
      label: 'Facebook',
      ariaLabel: 'Facebook – udostępnij wpis',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      external: true,
    },
    {
      label: 'LinkedIn',
      ariaLabel: 'LinkedIn – udostępnij wpis',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      external: true,
    },
    {
      label: 'E-mail',
      ariaLabel: 'E-mail – wyślij link do wpisu',
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${title}\n${url}`)}`,
      external: false,
    },
  ]
}
