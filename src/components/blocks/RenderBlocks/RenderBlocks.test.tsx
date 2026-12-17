import { render, screen } from '@testing-library/react'

import { RenderBlocks } from './RenderBlocks'
import {
  blockDataFixture,
  faqBlockFixture,
  heroBlockFixture,
} from '../../../../tests/fixtures/blockData'

import type { BlockRenderProps, PageBlock } from '@/types/blocks'

const unknownBlock = { blockType: 'nieznany', id: 'x' } as unknown as PageBlock

describe('RenderBlocks', () => {
  it('nieznany typ bloku nie wywraca strony, a pozostałe bloki się renderują', () => {
    render(
      <RenderBlocks
        blocks={[heroBlockFixture, unknownBlock, faqBlockFixture]}
        data={blockDataFixture}
      />,
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pomogę Ci w sprawach')
    expect(
      screen.getByRole('heading', { level: 2, name: 'Najczęstsze pytania' }),
    ).toBeInTheDocument()
  })

  it('pomija puste i niepoprawne wpisy', () => {
    const broken = [null, undefined, {}] as unknown as PageBlock[]
    const { container } = render(<RenderBlocks blocks={broken} data={blockDataFixture} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('nic nie renderuje bez bloków', () => {
    const { container } = render(<RenderBlocks blocks={undefined} data={blockDataFixture} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('hero daje H1 tylko jako pierwszy blok strony bez nagłówka', () => {
    render(<RenderBlocks blocks={[faqBlockFixture, heroBlockFixture]} data={blockDataFixture} />)
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it('przy nagłówku strony hero nie dubluje H1', () => {
    render(<RenderBlocks blocks={[heroBlockFixture]} data={blockDataFixture} hasPageHeading />)
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it('pozwala podmienić renderer dla strony', () => {
    const CustomFaq = ({ block }: BlockRenderProps<'faq'>) => <p>Własne FAQ: {block.heading}</p>
    render(
      <RenderBlocks
        blocks={[faqBlockFixture]}
        data={blockDataFixture}
        overrides={{ faq: CustomFaq }}
      />,
    )
    expect(screen.getByText('Własne FAQ: Najczęstsze pytania')).toBeInTheDocument()
  })

  it('blok z kotwicą dostaje element z identyfikatorem do linkowania', () => {
    const { container } = render(
      <RenderBlocks
        blocks={[{ ...faqBlockFixture, anchor: 'faq' } as PageBlock]}
        data={blockDataFixture}
      />,
    )
    expect(container.querySelector('#faq')).not.toBeNull()
  })
})
