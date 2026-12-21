import { describeFile, formatFileSize } from './fileSize'

describe('rozmiary plików', () => {
  it('formatuje kilobajty i megabajty po polsku', () => {
    expect(formatFileSize(200)).toBe('1 KB')
    expect(formatFileSize(305_152)).toBe('298 KB')
    expect(formatFileSize(6_501_171)).toBe('6,2 MB')
  })

  it('opisuje wymiary, format i rozmiar', () => {
    expect(
      describeFile({ width: 5472, height: 3648, mimeType: 'image/jpeg', filesize: 6_501_171 }),
    ).toBe('5472 × 3648 px · JPG · 6,2 MB')
    expect(describeFile({})).toBeNull()
  })
})
