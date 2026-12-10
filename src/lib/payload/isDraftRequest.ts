import { draftMode } from 'next/headers'

export async function isDraftRequest(): Promise<boolean> {
  try {
    const { isEnabled } = await draftMode()
    return isEnabled
  } catch {
    return false
  }
}
