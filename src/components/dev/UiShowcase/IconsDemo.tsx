import { Icon, iconNames, specializationIconNames } from '@/components/ui/Icon'
import { IconCircle } from '@/components/ui/IconCircle'

import { ShowcaseLabel } from './ShowcaseGroup'
import styles from './UiShowcase.module.css'

const specializationSet = new Set<string>(specializationIconNames)

export function IconsDemo() {
  return (
    <div className={styles.stack}>
      <ShowcaseLabel>Ikony specjalizacji (IconCircle)</ShowcaseLabel>
      <div className={styles.iconGrid}>
        {specializationIconNames.map((name) => (
          <span key={name} className={styles.iconCell}>
            <IconCircle name={name} />
            {name}
          </span>
        ))}
      </div>
      <ShowcaseLabel>IconCircle – rozmiary i statusy</ShowcaseLabel>
      <div className={styles.row}>
        <IconCircle name="phone" size="sm" />
        <IconCircle name="phone" />
        <IconCircle name="check" size="lg" status="success" />
        <IconCircle name="alert" size="xl" status="danger" />
      </div>
      <ShowcaseLabel>Ikony interfejsu</ShowcaseLabel>
      <div className={styles.iconGrid}>
        {iconNames
          .filter((name) => !specializationSet.has(name))
          .map((name) => (
            <span key={name} className={styles.iconCell}>
              <Icon name={name} />
              {name}
            </span>
          ))}
      </div>
    </div>
  )
}
