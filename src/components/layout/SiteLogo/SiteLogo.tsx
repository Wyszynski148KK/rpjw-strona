import Image from 'next/image'

export const siteLogoSrc = '/brand/logo-kancelaria-radcy-prawnego-jasne.png'

export const siteLogoAlt = 'Radca Prawny Jerzy Wyszyński Kancelaria Radcy Prawnego w Katowicach'

export type SiteLogoProps = {
  width: number
  height: number
  sizes?: string
  priority?: boolean
  className?: string
}

export function SiteLogo({ width, height, sizes, priority = false, className }: SiteLogoProps) {
  return (
    <Image
      src={siteLogoSrc}
      alt={siteLogoAlt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  )
}
