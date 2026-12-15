import { startCaddyStack, stopCaddyStack } from './caddyStack'

export default async function globalSetup() {
  await startCaddyStack()
  return () => stopCaddyStack()
}
