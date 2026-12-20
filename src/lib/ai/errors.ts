import type { AiUsageTotals } from './types'

export type AiErrorCode =
  | 'aborted'
  | 'configuration'
  | 'failed'
  | 'invalid'
  | 'noSamples'
  | 'overloaded'
  | 'refusal'
  | 'timeout'
  | 'truncated'

const errorDetails: Record<AiErrorCode, { status: number; message: string }> = {
  aborted: { status: 499, message: 'Generowanie zostało przerwane.' },
  configuration: {
    status: 503,
    message:
      'Asystent AI jest źle skonfigurowany. Skontaktuj się z osobą, która opiekuje się stroną.',
  },
  failed: { status: 502, message: 'Asystent AI nie odpowiedział. Spróbuj ponownie za chwilę.' },
  invalid: {
    status: 502,
    message: 'Nie udało się przygotować poprawnej propozycji. Spróbuj ponownie.',
  },
  noSamples: {
    status: 400,
    message:
      'Najpierw dodaj próbkę tekstu albo włącz „Ucz się z tekstów na stronie” i zapisz zmiany.',
  },
  overloaded: {
    status: 503,
    message: 'Dostawca AI jest teraz przeciążony. Spróbuj ponownie za kilka minut.',
  },
  refusal: {
    status: 422,
    message: 'Asystent AI odmówił przygotowania tego tekstu. Zmień temat lub treść polecenia.',
  },
  timeout: {
    status: 504,
    message: 'Generowanie trwało zbyt długo. Spróbuj ponownie albo skróć tekst.',
  },
  truncated: {
    status: 502,
    message: 'Tekst został ucięty, bo był za długi. Wybierz mniejszą długość i spróbuj ponownie.',
  },
}

export class AiError extends Error {
  readonly code: AiErrorCode
  readonly status: number
  readonly usage?: AiUsageTotals
  readonly model?: string

  constructor(
    code: AiErrorCode,
    options: { cause?: unknown; usage?: AiUsageTotals; model?: string } = {},
  ) {
    super(errorDetails[code].message, { cause: options.cause })
    this.name = 'AiError'
    this.code = code
    this.status = errorDetails[code].status
    this.usage = options.usage
    this.model = options.model
  }
}

export function toAiError(error: unknown): AiError {
  return error instanceof AiError ? error : new AiError('failed', { cause: error })
}
