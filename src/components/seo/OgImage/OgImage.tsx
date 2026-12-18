import { createElement } from 'react'

import type { CSSProperties } from 'react'

export type OgImageProps = {
  title: string
  eyebrow?: string | null
  host: string
  logoSrc: string
}

const colors = { navy: '#1e2c46', ink: '#131313', gold: '#cba36d', white: '#ffffff' }

const longTitleLength = 70

const frame: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  width: '100%',
  height: '100%',
  padding: '64px 72px',
  borderBottom: `14px solid ${colors.gold}`,
  backgroundColor: colors.ink,
  backgroundImage: `linear-gradient(135deg, ${colors.ink}, ${colors.navy})`,
  color: colors.white,
  fontFamily: 'Manrope, Manrope Ext',
}

const heading: CSSProperties = {
  display: 'block',
  maxWidth: 1040,
  fontFamily: 'Jost, Jost Ext',
  fontWeight: 600,
  lineHeight: 1.15,
  lineClamp: 4,
}

export function OgImage({ title, eyebrow, host, logoSrc }: OgImageProps) {
  return (
    <div style={frame}>
      {createElement('img', { src: logoSrc, alt: '', width: 482, height: 80 })}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {eyebrow && (
          <div style={{ display: 'flex', color: colors.gold, fontSize: 28 }}>{eyebrow}</div>
        )}
        <div style={{ ...heading, fontSize: title.length > longTitleLength ? 52 : 66 }}>
          {title}
        </div>
      </div>
      <div style={{ display: 'flex', color: colors.gold, fontSize: 26 }}>{host}</div>
    </div>
  )
}
