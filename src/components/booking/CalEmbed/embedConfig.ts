import { calcomDesignTokens as tokens, calcomEmbedTheme } from '@/config/calcom'

export const calEmbedNamespace = 'rezerwacja'

export function buildCalEmbedConfig(notes: string | null): Record<string, string> {
  return {
    layout: calcomEmbedTheme.layout,
    theme: calcomEmbedTheme.theme,
    ...(notes ? { notes } : {}),
  }
}

export const calEmbedCssVars: Record<string, string> = {
  'cal-brand': tokens.gold.value,
  'cal-brand-emphasis': tokens.goldEmphasis.value,
  'cal-brand-text': tokens.ink.value,
  'cal-bg': tokens.white.value,
  'cal-bg-muted': tokens.paper.value,
  'cal-bg-subtle': tokens.hover.value,
  'cal-bg-emphasis': tokens.paper.value,
  'cal-border': tokens.lineInput.value,
  'cal-border-subtle': tokens.line.value,
  'cal-border-muted': tokens.line.value,
  'cal-border-booker': tokens.line.value,
  'cal-border-emphasis': tokens.hoverLine.value,
  'cal-text': tokens.bodySoft.value,
  'cal-text-emphasis': tokens.ink.value,
  'cal-text-subtle': tokens.muted.value,
  'cal-text-muted': tokens.disabled.value,
  radius: tokens.radius.value,
  'radius-xs': tokens.radius.value,
  'radius-md': tokens.radius.value,
  'radius-lg': tokens.radius.value,
  'radius-xl': tokens.radius.value,
  'radius-2xl': tokens.radius.value,
  'radius-3xl': tokens.radius.value,
}

export const calEmbedUi = {
  theme: calcomEmbedTheme.theme,
  layout: calcomEmbedTheme.layout,
  hideEventTypeDetails: false,
  styles: { branding: { brandColor: calcomEmbedTheme.brandColor } },
  cssVarsPerTheme: {
    light: calEmbedCssVars,
    dark: calEmbedCssVars,
  },
} as const
