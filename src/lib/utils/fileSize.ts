const numberFormatter = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 1 })
const bytesInKilobyte = 1024

export function formatFileSize(bytes: number): string {
  const kilobytes = bytes / bytesInKilobyte
  if (kilobytes < bytesInKilobyte) return `${Math.max(1, Math.round(kilobytes))} KB`
  return `${numberFormatter.format(kilobytes / bytesInKilobyte)} MB`
}

const formatLabels: Record<string, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
  'image/avif': 'AVIF',
}

export type FileDetails = {
  width?: number | null
  height?: number | null
  mimeType?: string | null
  filesize?: number | null
}

export function describeFile({ width, height, mimeType, filesize }: FileDetails): string | null {
  const parts = [
    width && height ? `${width} × ${height} px` : null,
    mimeType ? (formatLabels[mimeType] ?? mimeType) : null,
    filesize ? formatFileSize(filesize) : null,
  ].filter(Boolean)
  return parts.length > 0 ? parts.join(' · ') : null
}
