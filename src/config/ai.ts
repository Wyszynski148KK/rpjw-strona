export const aiSampleMaxLength = 6_000

export const aiSamplesDefaultLimit = 30_000

export const aiMonthlyTokenDefaultLimit = 2_000_000

export const aiRequestsPerHour = 30

export const aiInputLimits = {
  topic: 300,
  keywords: 300,
  selection: 8_000,
  document: 60_000,
  points: 30,
  point: 500,
} as const

export const aiVerificationNotice =
  'Tekst wygenerowany przez AI wymaga weryfikacji przed publikacją.'

export const aiPublishBlockedMessage =
  'Ten tekst powstał z pomocą AI. Przeczytaj go, zaznacz pole „Treść sprawdzona” i dopiero wtedy opublikuj. Szkic możesz zapisać w każdej chwili.'

export const aiStylePrivacyNotice =
  'AI nie jest trenowane na Pana tekstach – przy każdym użyciu dostaje opis stylu i kilka próbek jako wzór. Teksty pozostają na serwerze strony i są wysyłane do dostawcy AI tylko przy generowaniu.'

export const draftLengths = ['short', 'medium', 'long'] as const

export type DraftLength = (typeof draftLengths)[number]

export const draftLengthLabels: Record<DraftLength, string> = {
  short: 'Krótki',
  medium: 'Średni',
  long: 'Długi',
}

export const improveModes = ['style', 'shorten', 'simplify', 'errors'] as const

export type ImproveMode = (typeof improveModes)[number]

export const improveModeLabels: Record<ImproveMode, string> = {
  style: 'Popraw styl',
  shorten: 'Skróć',
  simplify: 'Uprość język',
  errors: 'Popraw błędy',
}

export const pageTextModes = ['shorten', 'rephrase', 'accessible'] as const

export type PageTextMode = (typeof pageTextModes)[number]

export const pageTextModeLabels: Record<PageTextMode, string> = {
  shorten: 'Skróć',
  rephrase: 'Przeredaguj',
  accessible: 'Bardziej przystępnie',
}

export const metaLimits = { title: 60, description: 155 } as const

export const titleProposalCount = 5

export const metaProposalCount = 2
