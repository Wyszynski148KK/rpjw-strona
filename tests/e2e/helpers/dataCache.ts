import { rmSync } from 'node:fs'
import path from 'node:path'

export const dataCacheDirs = [
  path.join(process.cwd(), '.next', 'cache', 'fetch-cache'),
  path.join(process.cwd(), '.next', 'standalone', '.next', 'cache', 'fetch-cache'),
]

export function clearDataCacheDirs(): void {
  for (const dir of dataCacheDirs) rmSync(dir, { recursive: true, force: true })
}
