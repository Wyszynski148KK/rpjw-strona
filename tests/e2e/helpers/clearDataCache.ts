import { rm } from 'node:fs/promises'
import path from 'node:path'

export default async function clearDataCache(): Promise<void> {
  await rm(path.join(process.cwd(), '.next', 'cache', 'fetch-cache'), {
    recursive: true,
    force: true,
  })
}
