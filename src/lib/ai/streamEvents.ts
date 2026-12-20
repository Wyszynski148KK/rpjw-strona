export type DraftStreamEvent =
  | { type: 'text'; text: string }
  | { type: 'done'; warnings: string[] }
  | { type: 'error'; message: string }
