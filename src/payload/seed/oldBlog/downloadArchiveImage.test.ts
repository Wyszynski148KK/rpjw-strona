import { existsSync, mkdtempSync, rmSync } from 'fs'
import { tmpdir } from 'os'
import path from 'path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { downloadArchiveImage, retryDelayMs } from './downloadArchiveImage'

const url = 'https://web.archive.org/web/20230320164741im_/https://example.test/a.jpg'

function imageResponse() {
  return new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/jpeg' } })
}

function statusResponse(status: number) {
  return new Response('', { status, headers: { 'content-type': 'text/html' } })
}

describe('downloadArchiveImage', () => {
  let dir: string
  let target: string
  const wait = vi.fn(() => Promise.resolve())
  const log = vi.fn()

  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'archive-'))
    target = path.join(dir, 'a.jpg')
    wait.mockClear()
    log.mockClear()
  })

  afterEach(() => rmSync(dir, { recursive: true, force: true }))

  it('przy 429 ponawia najwyżej 2 razy i pomija obrazek', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(statusResponse(429)))
    const result = await downloadArchiveImage(url, target, { fetchImpl, wait, log })
    expect(result).toBe('rate-limited')
    expect(fetchImpl).toHaveBeenCalledTimes(3)
    expect(wait).toHaveBeenCalledTimes(2)
    expect(existsSync(target)).toBe(false)
  })

  it('zapisuje obrazek po udanym ponowieniu', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(statusResponse(429))
      .mockResolvedValueOnce(imageResponse())
    const result = await downloadArchiveImage(url, target, { fetchImpl, wait, log })
    expect(result).toBe('saved')
    expect(existsSync(target)).toBe(true)
  })

  it('nie ponawia przy 404', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(statusResponse(404)))
    expect(await downloadArchiveImage(url, target, { fetchImpl, wait, log })).toBe('failed')
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it('uwzględnia nagłówek Retry-After z limitem', () => {
    expect(retryDelayMs('3', 0)).toBe(3000)
    expect(retryDelayMs('600', 0)).toBe(60_000)
    expect(retryDelayMs(null, 1)).toBe(20_000)
  })
})
