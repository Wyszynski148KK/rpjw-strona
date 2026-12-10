import { render, screen } from '@testing-library/react'

import { GalleryBlock } from './GalleryBlock'
import { blockDataFixture } from '../../../../tests/fixtures/blockData'

const media = {
  id: 1,
  alt: 'Kancelaria w Katowicach',
  url: '/api/media/file/kancelaria.webp',
  width: 1600,
  height: 1200,
  updatedAt: '',
  createdAt: '',
}

describe('GalleryBlock', () => {
  it('renderuje zdjęcia z opisowym alt', () => {
    render(
      <GalleryBlock
        block={{ blockType: 'gallery', heading: 'Galeria', images: [media] }}
        data={blockDataFixture}
        isFirst={false}
        headingId="g"
      />,
    )
    expect(screen.getByRole('img', { name: 'Kancelaria w Katowicach' })).toBeInTheDocument()
  })

  it('bez załadowanych zdjęć nic nie renderuje', () => {
    const { container } = render(
      <GalleryBlock
        block={{ blockType: 'gallery', images: [5] }}
        data={blockDataFixture}
        isFirst={false}
        headingId="g"
      />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})
