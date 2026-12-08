import type { ReactNode, SVGProps } from 'react'

export type IconGlyphProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'viewBox'>

export type IconGlyph = ((props: IconGlyphProps) => ReactNode) & { displayName: string }

export function createIcon(displayName: string, shapes: ReactNode): IconGlyph {
  const Glyph = (props: IconGlyphProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {shapes}
    </svg>
  )
  Glyph.displayName = displayName
  return Glyph
}

export function createPathIcon(displayName: string, d: string): IconGlyph {
  return createIcon(displayName, <path d={d} />)
}
