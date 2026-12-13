import { getImage, toMediaSrc } from './media'

import type { Media } from '@/types/payload-types'

describe('toMediaSrc', () => {
  it('zamienia pełny adres pliku z Payload na ścieżkę względną', () => {
    expect(toMediaSrc('http://localhost:3000/api/media/file/wpis-800x600.webp')).toBe(
      '/api/media/file/wpis-800x600.webp',
    )
    expect(toMediaSrc('https://test.rpjw.pl/api/media/file/wpis.jpg?v=2')).toBe(
      '/api/media/file/wpis.jpg?v=2',
    )
  })

  it('zostawia ścieżki względne i inne adresy bez zmian', () => {
    expect(toMediaSrc('/api/media/file/wpis.jpg')).toBe('/api/media/file/wpis.jpg')
    expect(toMediaSrc('https://example.com/obraz.jpg')).toBe('https://example.com/obraz.jpg')
  })
})

describe('getImage', () => {
  it('zwraca wariant rozmiaru ze ścieżką względną', () => {
    const media = {
      id: 1,
      alt: 'Opis',
      url: 'http://localhost:3000/api/media/file/wpis.jpg',
      width: 1200,
      height: 800,
      sizes: {
        thumbnail: {
          url: 'http://localhost:3000/api/media/file/wpis-800x600.webp',
          width: 800,
          height: 600,
        },
      },
    } as unknown as Media
    expect(getImage(media, 'thumbnail')).toEqual({
      src: '/api/media/file/wpis-800x600.webp',
      width: 800,
      height: 600,
      alt: 'Opis',
    })
  })
})
