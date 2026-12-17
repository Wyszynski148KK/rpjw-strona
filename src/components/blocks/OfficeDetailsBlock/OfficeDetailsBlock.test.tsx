import { render, screen } from '@testing-library/react'

import { OfficeDetailsBlock } from './OfficeDetailsBlock'
import { blockDataFixture } from '../../../../tests/fixtures/blockData'

describe('OfficeDetailsBlock', () => {
  it('wstawia dane kancelarii z ustawień globalnych', () => {
    render(
      <OfficeDetailsBlock
        block={{
          blockType: 'officeDetails',
          text: '{nazwa}, {adres} · NIP: {nip} · nr wpisu {nr-wpisu}.',
        }}
        data={blockDataFixture}
        isFirst={false}
        headingId="blok-9"
      />,
    )
    expect(
      screen.getByText(
        'Kancelaria Testowa, ul. Testowa 1/2, 40-001 Katowice · NIP: 1234567890 · nr wpisu KT 1.',
      ),
    ).toBeInTheDocument()
  })
})
