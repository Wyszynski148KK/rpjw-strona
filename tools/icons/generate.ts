import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import sharp from 'sharp'

const appDir = path.join(process.cwd(), 'src/app')
const icon = readFileSync(path.join(appDir, 'icon.svg'))
const icoSizes = [16, 32, 48]
const directoryEntrySize = 16
const headerSize = 6

function renderPng(size: number): Promise<Buffer> {
  return sharp(icon, { density: 300 }).resize(size, size).png().toBuffer()
}

function buildIco(images: Buffer[]): Buffer {
  const header = Buffer.alloc(headerSize)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = headerSize + directoryEntrySize * images.length
  const entries = images.map((image, index) => {
    const entry = Buffer.alloc(directoryEntrySize)
    entry.writeUInt8(icoSizes[index], 0)
    entry.writeUInt8(icoSizes[index], 1)
    entry.writeUInt16LE(1, 4)
    entry.writeUInt16LE(32, 6)
    entry.writeUInt32LE(image.length, 8)
    entry.writeUInt32LE(offset, 12)
    offset += image.length
    return entry
  })
  return Buffer.concat([header, ...entries, ...images])
}

writeFileSync(
  path.join(appDir, 'favicon.ico'),
  buildIco(await Promise.all(icoSizes.map(renderPng))),
)
writeFileSync(path.join(appDir, 'apple-icon.png'), await renderPng(180))
for (const size of [192, 512]) {
  writeFileSync(
    path.join(process.cwd(), 'public/brand', `ikona-kancelaria-${size}.png`),
    await renderPng(size),
  )
}
