import { clearDataCacheDirs } from './dataCache'

export default async function clearDataCache(): Promise<void> {
  clearDataCacheDirs()
}
