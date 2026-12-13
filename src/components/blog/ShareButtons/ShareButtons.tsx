import { Button } from '@/components/ui/Button'
import { cx } from '@/lib/utils/cx'

import { CopyLinkButton } from './CopyLinkButton'
import { NativeShareButton } from './NativeShareButton'
import styles from './ShareButtons.module.css'
import { buildShareLinks } from './shareLinks'

export type ShareButtonsProps = {
  url: string
  title: string
  className?: string
}

export function ShareButtons({ url, title, className }: ShareButtonsProps) {
  return (
    <div className={cx(styles.share, className)}>
      <strong className={styles.label}>Udostępnij:</strong>
      {buildShareLinks(url, title).map((link) => (
        <Button
          key={link.label}
          href={link.href}
          variant="line"
          size="sm"
          aria-label={link.ariaLabel}
          {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {link.label}
        </Button>
      ))}
      <CopyLinkButton url={url} />
      <NativeShareButton url={url} title={title} />
    </div>
  )
}
