export function isDevToolsEnabled(): boolean {
  return process.env.NODE_ENV !== 'production'
}
