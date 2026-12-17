import { Container } from '@/components/ui/Container'
import { fixOrphans } from '@/lib/typography/fixOrphans'
import { replaceSettingsTokens } from '@/lib/utils/settingsTokens'

import styles from './OfficeDetailsBlock.module.css'

import type { BlockRenderProps } from '@/types/blocks'

export type OfficeDetailsBlockProps = BlockRenderProps<'officeDetails'>

export function OfficeDetailsBlock({ block, data }: OfficeDetailsBlockProps) {
  if (!block.text) return null
  return (
    <div className={styles.strip} data-tone="light">
      <Container>
        <p className={styles.text}>
          {fixOrphans(replaceSettingsTokens(block.text, data.site.tokens))}
        </p>
      </Container>
    </div>
  )
}
