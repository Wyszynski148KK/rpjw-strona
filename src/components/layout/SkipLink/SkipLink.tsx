import styles from './SkipLink.module.css'

export type SkipLinkProps = {
  targetId?: string
}

export function SkipLink({ targetId = 'tresc' }: SkipLinkProps) {
  return (
    <a className={styles.skip} href={`#${targetId}`}>
      Przejdź do treści
    </a>
  )
}
