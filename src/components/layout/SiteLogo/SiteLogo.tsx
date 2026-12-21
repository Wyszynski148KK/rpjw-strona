import Image from 'next/image'

export const siteLogoSrc = '/brand/logo-kancelaria-radcy-prawnego-jasne.png'

export const siteLogoAlt = 'Radca Prawny Jerzy Wyszyński Kancelaria Radcy Prawnego w Katowicach'

export type SiteLogoProps = {
  width: number
  height: number
  sizes?: string
  loading?: 'lazy' | 'eager'
  className?: string
}

export function SiteLogo({ width, height, sizes, loading, className }: SiteLogoProps) {
  return (
    <Image
      src={siteLogoSrc}
      alt={siteLogoAlt}
      width={width}
      height={height}
      sizes={sizes}
      loading={loading}
      className={className}
    />
  )
}
