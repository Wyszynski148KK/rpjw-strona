export const breakpoints = {
  tabletSm: 641,
  tablet: 768,
  desktop: 1021,
  desktopLg: 1200,
} as const

export type BreakpointName = keyof typeof breakpoints

export function minWidthQuery(name: BreakpointName): string {
  return `(min-width: ${breakpoints[name]}px)`
}

export function maxWidthQuery(name: BreakpointName): string {
  return `(max-width: ${breakpoints[name] - 1}px)`
}
