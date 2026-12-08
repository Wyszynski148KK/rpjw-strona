import sharp from 'sharp'

import type { CollectionBeforeChangeHook, CollectionBeforeOperationHook } from 'payload'

type OriginalFileInfo = {
  originalFilesize: number
  originalWidth?: number
  originalHeight?: number
  originalMimeType?: string
}

const contextKey = 'originalFileInfo'

export const captureOriginalFile: CollectionBeforeOperationHook = async ({
  args,
  operation,
  req,
}) => {
  if (operation !== 'create' && operation !== 'update') return args
  const file = req.file
  if (!file?.data) return args
  const info: OriginalFileInfo = { originalFilesize: file.size, originalMimeType: file.mimetype }
  try {
    const metadata = await sharp(file.data).metadata()
    info.originalWidth = metadata.width
    info.originalHeight = metadata.height
  } catch (error) {
    req.payload.logger.warn({
      err: error,
      msg: 'Nie udało się odczytać wymiarów oryginalnego pliku',
    })
  }
  req.context[contextKey] = info
  return args
}

export const storeOriginalFile: CollectionBeforeChangeHook = ({ data, req }) => {
  const info = req.context[contextKey] as OriginalFileInfo | undefined
  if (!info) return data
  return { ...data, ...info }
}
